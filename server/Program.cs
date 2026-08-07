var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// All endpoints live under /api so the Vite dev server can proxy them by prefix.
app.MapGet("/api/hello", () => new { Message = "Hello from ASP.NET Core minimal API" });

app.Run();
