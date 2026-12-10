// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
using System.Text.RegularExpressions;
using Soncle.Core.Models;

namespace Soncle.Flow;

public static partial class FlowMath
{
    private static readonly Regex LiveRe = new(@"\blive\b|\(live|concert", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant);
    internal static bool IsLive(FlowTrack t) => LiveRe.IsMatch(t.Title ?? string.Empty);

    /// <summary>
    /// Whole-set polish for curated playlists (port of <c>refineSet</c> in flow.js). PlanFlow is greedy,
    /// so songs it passes over pile up at the end; this scores the entire order at once (every seam, the
    /// energy arc, themes, artist runs, eras, live takes) and swaps songs, or reverses runs, while that
    /// total improves. The first and last track stay put unless PinFirst / PinLast is false.
    /// </summary>
    public static List<FlowTrack> RefineSet(IReadOnlyList<FlowTrack> order, Func<string, FlowFeatures?> feat, FlowOptions? o = null)
    {
        o ??= new FlowOptions();
        var n = order.Count;
        if (n < 4) return order.ToList();
        var F = order.Select(t => feat(t.Id)).ToArray();
        var E = order.Select((t, i) => EnergyOf(t, F[i])).ToArray();
        var artist = order.Select(t => (t.ArtistName ?? string.Empty).ToLowerInvariant()).ToArray();
        var live = order.Select(t => o.AvoidLive && IsLive(t)).ToArray();
        var themes = o.Themes ?? Array.Empty<FlowTheme>();
        var theme = order.Select(t => themes.Select(th => th.Match(t)).ToArray()).ToArray();
        var year = order.Select(t => o.EraOf?.Invoke(t) ?? 0).ToArray();
        var seam = new Dictionary<int, double>();
        double SeamCost(int a, int b)
        {
            var k = a * n + b;
            if (!seam.TryGetValue(k, out var v))
            {
                var tr = Transition(order[a], F[a], order[b], F[b]);
                v = (1 - tr.Score) * (0.4 + 0.6 * tr.Sure) + (o.Seam is not null ? (o.Seam(order[a], order[b]) ?? 0) * 0.5 : 0);
                seam[k] = v;
            }
            return v;
        }
        double PosCost(int i, double x)
        {
            var c = 0.0;
            if (o.Arc is not null) c += Math.Abs(E[i].E - o.Arc(x)) * 1.4 * E[i].C;
            for (var j = 0; j < themes.Count; j++)
                if (theme[i][j]) { var d = Math.Abs(x - themes[j].At) - themes[j].Spread; if (d > 0) c += d * themes[j].Pull; }
            if (live[i]) c += 0.4 * (1 - x);
            return c;
        }
        double Cost(int[] perm)
        {
            var c = 0.0;
            for (var k = 0; k < n; k++)
            {
                c += PosCost(perm[k], k / (double)(n - 1));
                if (k == 0) continue;
                c += SeamCost(perm[k - 1], perm[k]);
                if (artist[perm[k]].Length > 0 && artist[perm[k]] == artist[perm[k - 1]]) c += 0.35;
                if (k > 1 && artist[perm[k]].Length > 0 && artist[perm[k]] == artist[perm[k - 2]]) c += 0.1;
                if (year[perm[k]] != 0 && year[perm[k - 1]] != 0) c += Math.Min(0.25, Math.Max(0, Math.Abs(year[perm[k]] - year[perm[k - 1]]) - 8) * 0.012);
            }
            return c;
        }
        var p = Enumerable.Range(0, n).ToArray();
        int lo = o.PinFirst ? 1 : 0, hi = o.PinLast ? n - 1 : n;   // movable: [lo, hi)
        var best = Cost(p);
        var improved = true;
        for (var pass = 0; improved && pass < 30; pass++)
        {
            improved = false;
            for (var a = lo; a < hi; a++)
                for (var b = a + 1; b < hi; b++)
                {
                    (p[a], p[b]) = (p[b], p[a]);
                    var c = Cost(p);
                    if (c < best - 1e-9) { best = c; improved = true; }
                    else (p[a], p[b]) = (p[b], p[a]);
                }
            // 2-opt: reversing a run fixes a ramp that goes the wrong way, which single swaps can't
            for (var a = lo; a < hi - 1; a++)
                for (var b = a + 2; b < hi; b++)
                {
                    var q = (int[])p.Clone();
                    Array.Reverse(q, a, b - a + 1);
                    var c = Cost(q);
                    if (c < best - 1e-9) { best = c; p = q; improved = true; }
                }
        }
        return p.Select(i => order[i]).ToList();
    }
}
