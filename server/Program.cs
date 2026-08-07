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

// Paging happens on the server: the client asks for a page, never the whole set.
app.MapGet("/api/packages", (int page = 1, int pageSize = 6) =>
{
    page = Math.Max(1, page);
    pageSize = Math.Clamp(pageSize, 1, 50);

    var totalPages = (int)Math.Ceiling(Packages.All.Count / (double)pageSize);
    var items = Packages.All
        .Skip((page - 1) * pageSize)
        .Take(pageSize);

    return new
    {
        Items = items,
        Page = page,
        PageSize = pageSize,
        TotalItems = Packages.All.Count,
        TotalPages = totalPages,
    };
});

app.Run();

record ContactRequest(string Name, string Email, string Topic, string Message);

record Package(string Name, string Ecosystem, string Description);

static class Packages
{
    public static readonly IReadOnlyList<Package> All =
    [
        new("react", "npm", "The UI library this template's client is built with."),
        new("vite", "npm", "Dev server and bundler with instant HMR."),
        new("typescript", "npm", "JavaScript with a type system bolted on properly."),
        new("tailwindcss", "npm", "Utility-first CSS framework, v4 config-less."),
        new("zod", "npm", "TypeScript-first schema validation."),
        new("react-hook-form", "npm", "Performant form state without re-render storms."),
        new("embla-carousel", "npm", "The physics engine under the shadcn carousel."),
        new("react-router", "npm", "Client-side routing, v8 single-package era."),
        new("Microsoft.AspNetCore.App", "nuget", "The shared framework serving this very endpoint."),
        new("System.Text.Json", "nuget", "The serializer camelCasing these property names."),
        new("Dapper", "nuget", "Micro-ORM: SQL in, objects out, nothing hidden."),
        new("Polly", "nuget", "Resilience policies — retry, circuit-breaker, timeout."),
        new("FluentValidation", "nuget", "Where the contact-form rules would live at scale."),
        new("Serilog", "nuget", "Structured logging with sinks for everything."),
        new("xunit", "nuget", "The default answer to 'how do we test this?'"),
        new("MediatR", "nuget", "In-process messaging for the CQRS-inclined."),
        new("eslint", "npm", "Linting that catches the bugs types cannot."),
        new("prettier", "npm", "Ends formatting debates by having no options."),
        new("lucide-react", "npm", "The icon set shadcn components import from."),
        new("motion", "npm", "Animation library powering the bento guide page."),
    ];
}
