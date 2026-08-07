using System.Diagnostics;
using System.Runtime.InteropServices;

// ConsoleHost — launch path 2. F5 this project from Visual Studio or VS Code
// and it starts the ASP.NET Core server and the Vite dev server together,
// streaming both outputs with a colored prefix. Ctrl+C stops both trees.

var root = FindRepoRoot();

var server = Start(
    "server",
    ConsoleColor.Magenta,
    "dotnet",
    "run --project \"" + Path.Combine(root, "server") + "\"",
    root);

var client = Start(
    "client",
    ConsoleColor.Cyan,
    OperatingSystem.IsWindows() ? "cmd" : "npm",
    OperatingSystem.IsWindows() ? "/c npm run dev" : "run dev",
    Path.Combine(root, "client"));

Console.CancelKeyPress += (_, e) =>
{
    e.Cancel = true; // we handle shutdown ourselves so both trees die together
    StopAll();
};
// SIGTERM is what IDEs and process managers send on "stop" — without an explicit
// handler the runtime exits before the child trees are killed, orphaning them.
using var sigterm = PosixSignalRegistration.Create(PosixSignal.SIGTERM, ctx =>
{
    ctx.Cancel = true;
    StopAll();
    Environment.Exit(0);
});

Console.WriteLine("ConsoleHost: client on http://localhost:5173, server on http://localhost:5170");
Console.WriteLine("ConsoleHost: press Ctrl+C to stop both.");

// If either process dies on its own, take the other one down too.
Task.WaitAny(server.WaitForExitAsync(), client.WaitForExitAsync());
StopAll();

void StopAll()
{
    foreach (var process in new[] { client, server })
    {
        try
        {
            if (process is { HasExited: false })
                process.Kill(entireProcessTree: true);
        }
        catch (Exception)
        {
            // already exited, or the tree walk raced a dying process — keep
            // going so the other tree still gets killed
        }
    }
}

static Process Start(string label, ConsoleColor color, string fileName, string arguments, string workingDirectory)
{
    var process = new Process
    {
        StartInfo = new ProcessStartInfo
        {
            FileName = fileName,
            Arguments = arguments,
            WorkingDirectory = workingDirectory,
            UseShellExecute = false,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
        },
        EnableRaisingEvents = true,
    };

    void Relay(string? line)
    {
        if (line is null) return;
        lock (Console.Out)
        {
            Console.ForegroundColor = color;
            Console.Write($"[{label}] ");
            Console.ResetColor();
            Console.WriteLine(line);
        }
    }

    process.OutputDataReceived += (_, e) => Relay(e.Data);
    process.ErrorDataReceived += (_, e) => Relay(e.Data);

    if (!process.Start())
        throw new InvalidOperationException($"Failed to start {label} ({fileName} {arguments})");

    process.BeginOutputReadLine();
    process.BeginErrorReadLine();
    return process;
}

// Works from bin/Debug/net10.0 (F5) and from a plain `dotnet run` alike:
// walk upward until we see the client/ and server/ folders.
static string FindRepoRoot()
{
    var dir = new DirectoryInfo(AppContext.BaseDirectory);
    while (dir is not null)
    {
        if (Directory.Exists(Path.Combine(dir.FullName, "client")) &&
            Directory.Exists(Path.Combine(dir.FullName, "server")))
            return dir.FullName;
        dir = dir.Parent;
    }
    throw new DirectoryNotFoundException(
        "Could not locate the repo root (a folder containing client/ and server/).");
}
