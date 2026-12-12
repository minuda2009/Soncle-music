// Soncle · by minuda2009 (https://github.com/minuda2009) · GPL-3.0-or-later
using System.Diagnostics;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace Soncle.Windows.Web;

/// <summary>
/// Show recordings from the VC Broadcast plugin (renderer/vc/show.js, mp4.js): the page streams
/// a hybrid MP4 here as it records, and every piece is flushed to disk at once, so a crash or a
/// power cut keeps the recording up to the last couple of seconds. When it stops, the page
/// rewrites the header in place (duration and chapters). Files only ever go to
/// <c>Videos\Soncle Broadcasts</c>, under names the page chooses but this class cleans.
/// </summary>
internal sealed class WebRecordings : IDisposable
{
    private const long MaxFile = 16L << 30;   // 16 GB: about ten hours of 1080p video, or days of audio
    private readonly Dictionary<int, FileStream> _open = new();
    private readonly object _gate = new();
    private int _next;

    public static string Folder => Path.Combine(VideosFolder(), "Soncle Broadcasts");

    // MyVideos can come back empty (a redirected or missing library): never fall into a relative path
    private static string VideosFolder()
    {
        var v = Environment.GetFolderPath(Environment.SpecialFolder.MyVideos);
        return string.IsNullOrEmpty(v) ? Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "Videos") : v;
    }

    public JsonNode Open(string name)
    {
        Directory.CreateDirectory(Folder);
        var ext = Extension(name);
        var path = FreePath(Clean(name, ext));
        var fs = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.Read, 1 << 16);
        lock (_gate) { _open[++_next] = fs; return new JsonObject { ["id"] = _next, ["path"] = path }; }
    }

    /// <summary>The page's extension, so a WebM fallback is not saved with an MP4 name.</summary>
    private static string Extension(string name)
    {
        var ext = Path.GetExtension(name ?? "").ToLowerInvariant();
        return ext is ".mp4" or ".webm" or ".ogg" ? ext : ".mp4";
    }

    public void Write(int id, string base64)
    {
        var bytes = Convert.FromBase64String(base64);
        lock (_gate)
        {
            var fs = Get(id);
            if (fs.Length + bytes.Length > MaxFile) throw new IOException("The recording is too large");
            fs.Seek(0, SeekOrigin.End);
            fs.Write(bytes);
            fs.Flush(flushToDisk: true);
        }
    }

    /// <summary>Overwrite bytes inside the file (the header, when the recording is finished).</summary>
    public void Patch(int id, long offset, string base64)
    {
        var bytes = Convert.FromBase64String(base64);
        lock (_gate)
        {
            var fs = Get(id);
            if (offset < 0 || offset + bytes.Length > fs.Length) throw new ArgumentOutOfRangeException(nameof(offset));
            fs.Seek(offset, SeekOrigin.Begin);
            fs.Write(bytes);
            fs.Flush(flushToDisk: true);
            fs.Seek(0, SeekOrigin.End);
        }
    }

    public void Close(int id)
    {
        lock (_gate)
        {
            if (_open.Remove(id, out var fs)) fs.Dispose();
        }
    }

    /// <summary>A text file next to the recordings (the chapters).</summary>
    public JsonNode Text(string name, string text)
    {
        Directory.CreateDirectory(Folder);
        var path = FreePath(Clean(name, ".txt"));
        File.WriteAllText(path, text.Length > 1 << 20 ? text[..(1 << 20)] : text);
        return JsonValue.Create(path)!;
    }

    public bool Reveal(string path)
    {
        var full = Path.GetFullPath(path);
        if (!full.StartsWith(Folder + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase) || !File.Exists(full)) return false;
        Process.Start(new ProcessStartInfo("explorer.exe", $"/select,\"{full}\"") { UseShellExecute = false });
        return true;
    }

    public static int IntArg(JsonElement args, string k) =>
        args.ValueKind == JsonValueKind.Object && args.TryGetProperty(k, out var v) && v.TryGetInt32(out var n) ? n : 0;

    public static long LongArg(JsonElement args, string k) =>
        args.ValueKind == JsonValueKind.Object && args.TryGetProperty(k, out var v) && v.TryGetInt64(out var n) ? n : -1;

    /// <summary>Only a file name, only in the folder, only the expected extension.</summary>
    internal static string Clean(string name, string ext)
    {
        var bare = Path.GetFileNameWithoutExtension(Path.GetFileName(name ?? ""));
        foreach (var c in Path.GetInvalidFileNameChars()) bare = bare.Replace(c, ' ');
        bare = bare.Trim().TrimEnd('.');
        if (bare.Length == 0) bare = "VC broadcast";
        if (bare.Length > 120) bare = bare[..120];
        return bare + ext;
    }

    private static string FreePath(string file)
    {
        var path = Path.Combine(Folder, file);
        var stem = Path.GetFileNameWithoutExtension(file);
        var ext = Path.GetExtension(file);
        for (var i = 2; File.Exists(path); i++) path = Path.Combine(Folder, $"{stem} ({i}){ext}");
        return path;
    }

    private FileStream Get(int id) => _open.TryGetValue(id, out var fs) ? fs : throw new InvalidOperationException("That recording isn't open");

    public void Dispose()
    {
        lock (_gate)
        {
            foreach (var fs in _open.Values) fs.Dispose();
            _open.Clear();
        }
    }
}
