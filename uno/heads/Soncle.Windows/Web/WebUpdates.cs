// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
using System.Text.Json.Nodes;
using Velopack;

namespace Soncle.Windows.Web;

/// <summary>
/// Updates for the installed Windows app (Velopack). The feed is one GitHub release, "win-updates",
/// that every Windows preview build adds to (.github/workflows/windows-preview.yml). Shortly after
/// start and every 6 hours the app looks for a newer version and downloads it in the background
/// (usually a small delta); the page then offers "Restart to update". Not taken now, it is applied
/// the next time Soncle starts (Velopack does that on its own). Nothing is checked, downloaded or
/// applied during a live broadcast. A copy run from a folder (not installed) never updates itself.
/// </summary>
internal sealed class WebUpdates : IDisposable
{
    public const string Feed = "https://github.com/minuda2009/Soncle-music/releases/download/win-updates";

    private readonly UpdateManager? _mgr;
    private readonly Func<bool> _busy;
    private readonly Action<string> _log;
    private readonly Action<JsonObject> _post;
    private readonly SemaphoreSlim _one = new(1, 1);
    private readonly Timer? _timer;
    private UpdateInfo? _ready;

    public WebUpdates(Func<bool> busy, Action<string> log, Action<JsonObject> post)
    {
        _busy = busy;
        _log = log;
        _post = post;
        try
        {
            var m = new UpdateManager(Feed);
            if (m.IsInstalled) _mgr = m;
        }
        catch (Exception e)
        {
            _log($"updates unavailable: {e.GetType().Name}");
        }
        if (_mgr is not null) _timer = new Timer(_ => _ = CheckAsync(false), null, TimeSpan.FromSeconds(45), TimeSpan.FromHours(6));
    }

    public JsonObject State() => new()
    {
        ["version"] = _mgr?.CurrentVersion?.ToString() ?? "",
        ["installed"] = _mgr is not null,
        ["ready"] = _ready?.TargetFullRelease.Version.ToString(),
    };

    /// <summary>Look for a newer version and download it. <paramref name="manual"/>: the user asked.</summary>
    public async Task<JsonObject> CheckAsync(bool manual)
    {
        if (_mgr is null) return new JsonObject { ["state"] = "not-installed" };
        if (_busy()) return new JsonObject { ["state"] = "broadcast" };
        if (_ready is not null) return new JsonObject { ["state"] = "ready", ["version"] = _ready.TargetFullRelease.Version.ToString() };
        if (!await _one.WaitAsync(0).ConfigureAwait(false)) return new JsonObject { ["state"] = "checking" };
        try
        {
            var info = await _mgr.CheckForUpdatesAsync().ConfigureAwait(false);
            if (info is null)
            {
                if (manual) _log("updates: up to date");
                return new JsonObject { ["state"] = "current", ["version"] = _mgr.CurrentVersion?.ToString() };
            }
            var v = info.TargetFullRelease.Version.ToString();
            if (_busy()) return new JsonObject { ["state"] = "broadcast", ["version"] = v };   // a show started meanwhile: next time
            _log($"updates: downloading {v}");
            await _mgr.DownloadUpdatesAsync(info).ConfigureAwait(false);
            _ready = info;
            _log($"updates: {v} ready");
            _post(new JsonObject { ["version"] = v });
            return new JsonObject { ["state"] = "ready", ["version"] = v };
        }
        catch (Exception e)
        {
            _log($"updates: check failed: {e.GetType().Name}: {e.Message}");
            return new JsonObject { ["state"] = "error", ["error"] = e.Message };
        }
        finally
        {
            _one.Release();
        }
    }

    /// <summary>Restart into the downloaded version. Refused during a broadcast.</summary>
    public bool Apply()
    {
        if (_mgr is null || _ready is null || _busy()) return false;
        _log($"updates: restarting into {_ready.TargetFullRelease.Version}");
        _mgr.ApplyUpdatesAndRestart(_ready.TargetFullRelease);
        return true;
    }

    public void Dispose()
    {
        _timer?.Dispose();
        _one.Dispose();
    }
}
