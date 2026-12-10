// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
using System.Text.Json.Nodes;
using Velopack;

namespace Soncle.Windows.Web;

/// <summary>
/// Updates for the installed Windows app (Velopack), silently. The feed is one GitHub release,
/// "win-updates", that every Windows preview build adds to (.github/workflows/windows-preview.yml).
/// Shortly after start and every 2 hours the app looks for a newer version and downloads it in the
/// background (usually a small delta). It is then installed without asking:
/// - when Soncle quits (the update is applied as the process exits; the next start is the new one);
/// - or, if Soncle sits hidden in the tray with nothing played for 30 minutes, right then: it
///   restarts into the new version and goes straight back to the tray.
/// Never while music plays, the window is open, or a broadcast or rehearsal is on. A missed chance is
/// taken at the next start anyway (Velopack applies a downloaded update on start). A copy run from a
/// folder (not installed) never updates itself.
/// </summary>
internal sealed class WebUpdates : IDisposable
{
    public const string Feed = "https://github.com/minuda2009/Soncle-music/releases/download/win-updates";

    private readonly UpdateManager? _mgr;
    private readonly Func<bool> _busy;
    private readonly Func<bool> _idle;
    private readonly Action<string> _log;
    private readonly Action<JsonObject> _post;
    private readonly SemaphoreSlim _one = new(1, 1);
    private readonly Timer? _timer, _idleTimer;
    private bool _applying;
    private UpdateInfo? _ready;

    /// <param name="busy">a broadcast or rehearsal is on: nothing at all happens</param>
    /// <param name="idle">hidden in the tray, nothing played for a while: safe to restart quietly</param>
    public WebUpdates(Func<bool> busy, Func<bool> idle, Action<string> log, Action<JsonObject> post)
    {
        _busy = busy;
        _idle = idle;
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
        if (_mgr is null) return;
        _timer = new Timer(_ => _ = CheckAsync(false), null, TimeSpan.FromSeconds(45), TimeSpan.FromHours(2));
        _idleTimer = new Timer(_ => ApplyIfIdle(), null, TimeSpan.FromMinutes(5), TimeSpan.FromMinutes(5));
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

    /// <summary>Restart into the downloaded version now (the user asked). Refused during a broadcast.</summary>
    public bool Apply()
    {
        if (_mgr is null || _ready is null || _busy() || _applying) return false;
        _applying = true;
        _log($"updates: restarting into {_ready.TargetFullRelease.Version}");
        _mgr.ApplyUpdatesAndRestart(_ready.TargetFullRelease);
        return true;
    }

    /// <summary>Hidden in the tray and idle: restart into the update, back into the tray.</summary>
    private void ApplyIfIdle()
    {
        try
        {
            if (_mgr is null || _ready is null || _applying || _busy() || !_idle()) return;
            _applying = true;
            _log($"updates: idle in the tray, installing {_ready.TargetFullRelease.Version} quietly");
            _mgr.ApplyUpdatesAndRestart(_ready.TargetFullRelease, new[] { "--tray" });
        }
        catch (Exception e)
        {
            _applying = false;
            _log($"updates: quiet install failed: {e.GetType().Name}: {e.Message}");
        }
    }

    /// <summary>Soncle is quitting: install a downloaded update as the process exits, silently.</summary>
    public void OnQuit()
    {
        try
        {
            if (_mgr is null || _ready is null || _applying || _busy()) return;
            _applying = true;
            _log($"updates: installing {_ready.TargetFullRelease.Version} as Soncle closes");
            _mgr.WaitExitThenApplyUpdates(_ready.TargetFullRelease, silent: true, restart: false);
        }
        catch (Exception e)
        {
            _log($"updates: install on quit failed: {e.GetType().Name}: {e.Message}");
        }
    }

    public void Dispose()
    {
        _timer?.Dispose();
        _idleTimer?.Dispose();
        _one.Dispose();
    }
}
