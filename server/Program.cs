var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

// All endpoints live under /api so the Vite dev server can proxy them by prefix.
app.MapGet("/api/hello", () => new { Message = "Hello from ASP.NET Core minimal API" });

// The client validates with zod before posting; the server re-validates because
// the client is a convenience, not a boundary.
app.MapPost("/api/contact", (ContactRequest contact) =>
{
    var errors = new Dictionary<string, string[]>();
    if (string.IsNullOrWhiteSpace(contact.Name)) errors["name"] = ["Name is required."];
    if (!contact.Email.Contains('@')) errors["email"] = ["A valid email is required."];
    if (contact.Message.Length < 10) errors["message"] = ["Message must be at least 10 characters."];

    return errors.Count > 0
        ? Results.ValidationProblem(errors)
        : Results.Ok(new { ReceivedAt = DateTimeOffset.UtcNow });
});

app.Run();

record ContactRequest(string Name, string Email, string Topic, string Message);
