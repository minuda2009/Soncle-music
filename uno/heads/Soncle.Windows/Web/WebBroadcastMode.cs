// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
using System.Diagnostics;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;

namespace Soncle.Windows.Web;

/// <summary>
/// While a VC broadcast is live: Soncle and every WebView2 process it runs (the browser, the page's
/// renderer, the audio and GPU utilities; the sound is played there, not in Soncle.exe) get High
/// priority and are opted out of Windows' power throttling (EcoQoS, "efficiency mode"), and the PC
/// and its display stay awake. Windows can lower these again (a new WebView2 process, efficiency mode
/// switched on by hand), so it is asked again every 30 seconds and whenever WebView2's processes
/// change. Everything goes back to normal when the show ends or the app closes.
/// High, not Realtime: Realtime can starve input, the audio stack itself and OBS's encoder, and
/// without admin rights Windows quietly gives High anyway.
/// </summary>
internal sealed class WebBroadcastMode : IDisposable
{
    private readonly Func<CoreWebView2Environment?> _env;
    private readonly Action<string> _log;
    private Timer? _timer;
    private CoreWebView2Environment? _hooked;
    private readonly object _gate = new();

    public WebBroadcastMode(Func<CoreWebView2Environment?> env, Action<string> log)
    {
        _env = env;
        _log = log;
    }

    public bool On { get; private set; }

    /// <summary>Called on the UI thread (the keep-awake request belongs to the thread that makes it).</summary>
    public int Set(bool on)
    {
        if (on == On) return on ? Apply(true) : 0;
        On = on;
        SetThreadExecutionState(on ? EsContinuous | EsSystemRequired | EsDisplayRequired : EsContinuous);
        var env = _env();
        if (on)
        {
            if (env is not null && _hooked is null) { env.ProcessInfosChanged += OnProcesses; _hooked = env; }
            _timer = new Timer(_ => Apply(true), null, TimeSpan.FromSeconds(30), TimeSpan.FromSeconds(30));
        }
        else
        {
            _timer?.Dispose(); _timer = null;
            if (_hooked is not null) { _hooked.ProcessInfosChanged -= OnProcesses; _hooked = null; }
        }
        var n = Apply(on);
        _log(on ? $"broadcast mode on: {n} processes at High priority, no power throttling, PC kept awake" : "broadcast mode off: priorities back to normal");
        return n;
    }

    private void OnProcesses(object? sender, object e) { if (On) Apply(true); }

    private int Apply(bool high)
    {
        lock (_gate)
        {
            var n = 0;
            foreach (var pid in ProcessIds())
            {
                try
                {
                    using var p = Process.GetProcessById(pid);
                    var want = high ? ProcessPriorityClass.High : ProcessPriorityClass.Normal;
                    if (p.PriorityClass != want) p.PriorityClass = want;
                    SetThrottling(p.Handle, high);
                    n++;
                }
                catch (Exception ex) when (ex is ArgumentException or InvalidOperationException or System.ComponentModel.Win32Exception)
                {
                    // the process ended, or Windows refused: the next pass tries again
                }
            }
            return n;
        }
    }

    private IEnumerable<int> ProcessIds()
    {
        yield return Environment.ProcessId;
        IReadOnlyList<CoreWebView2ProcessInfo>? infos = null;
        try { infos = _env()?.GetProcessInfos(); } catch (Exception) { /* WebView2 is closing */ }
        if (infos is null) yield break;
        foreach (var i in infos) yield return i.ProcessId;
    }

    // ---- Windows: power throttling (EcoQoS) and keeping the PC awake ----
    private const int ProcessPowerThrottling = 4;
    private const uint ThrottleExecutionSpeed = 0x1, ThrottleIgnoreTimerResolution = 0x4;

    [StructLayout(LayoutKind.Sequential)]
    private struct PowerThrottlingState
    {
        public uint Version, ControlMask, StateMask;
    }

    /// <summary>On: never throttle (control the flags, state off). Off: let Windows decide again.</summary>
    private static void SetThrottling(IntPtr process, bool exempt)
    {
        var s = new PowerThrottlingState
        {
            Version = 1,
            ControlMask = exempt ? ThrottleExecutionSpeed | ThrottleIgnoreTimerResolution : 0,
            StateMask = 0,
        };
        SetProcessInformation(process, ProcessPowerThrottling, ref s, (uint)Marshal.SizeOf<PowerThrottlingState>());
    }

    private const uint EsContinuous = 0x80000000, EsSystemRequired = 0x1, EsDisplayRequired = 0x2;

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool SetProcessInformation(IntPtr hProcess, int infoClass, ref PowerThrottlingState info, uint size);

    [DllImport("kernel32.dll")]
    private static extern uint SetThreadExecutionState(uint flags);

    public void Dispose()
    {
        if (On) Set(false);
        _timer?.Dispose();
    }
}
