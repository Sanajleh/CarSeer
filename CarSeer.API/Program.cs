using CarSeer.API.Services;

const string CorsPolicy = "CarSeer";

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddHttpClient<NhtsaClient>(c =>
{
    c.BaseAddress = new Uri("https://vpic.nhtsa.dot.gov/api/");
});

builder.Services.Configure<RouteOptions>(o => o.LowercaseUrls = true);

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? ["http://localhost:4200"];

builder.Services.AddCors(o => o.AddPolicy(CorsPolicy, p =>
    p.WithOrigins(allowedOrigins)
     .AllowAnyHeader()
     .AllowAnyMethod()));

var app = builder.Build();

app.UseRouting();
app.UseCors(CorsPolicy);
app.UseStaticFiles();

app.MapGet("/", () => Results.Ok(new { service = "CarSeer API", status = "running" }));
app.MapGet("/api/health", () => Results.Ok(new { status = "healthy" }));
app.MapControllers();

app.Run();
