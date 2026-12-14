using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Text.Json;
using System.Net.Http.Headers;
using System.Threading.RateLimiting;

var b = WebApplication.CreateBuilder(args);
var config = b.Configuration;
var local = b.Environment.IsDevelopment() && config["LocalDemo"] == "1";
b.Services.AddDbContext<School>(o => {
    if(local) o.UseSqlite("Data Source=practice.db");
    else o.UseSqlServer(config.GetConnectionString("School") ?? "Server=localhost;Database=Factory;Integrated Security=true;TrustServerCertificate=true");
});
b.Services.AddIdentityApiEndpoints<IdentityUser>().AddRoles<IdentityRole>().AddEntityFrameworkStores<School>();
b.Services.AddAuthorization();
b.Services.AddEndpointsApiExplorer();
b.Services.AddSwaggerGen();
b.Services.AddHttpClient();
b.Services.AddRateLimiter(o => o.AddPolicy("chat", ctx => RateLimitPartition.GetFixedWindowLimiter(ctx.User.FindFirstValue(ClaimTypes.NameIdentifier)!, _ => new FixedWindowRateLimiterOptions{PermitLimit=10,Window=TimeSpan.FromMinutes(1)})));
var app=b.Build();
using(var scope=app.Services.CreateScope()){
    var db=scope.ServiceProvider.GetRequiredService<School>();
    if(local) db.Database.EnsureCreated(); else db.Database.Migrate();
}
if(app.Environment.IsDevelopment()){app.UseSwagger();app.UseSwaggerUI();}
app.UseDefaultFiles();
app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();
app.MapGroup("/api/auth").MapIdentityApi<IdentityUser>();
var api=app.MapGroup("/api").RequireAuthorization();
api.MapGet("/progress",async (ClaimsPrincipal user, School db)=>{
    var row=await db.Backups.FindAsync(user.FindFirstValue(ClaimTypes.NameIdentifier));
    return row==null ? Results.NotFound() : Results.Text(row.Data,"application/json");
});
api.MapPost("/progress",async (ClaimsPrincipal user,School db,JsonElement data)=>{
    if(data.ValueKind!=JsonValueKind.Object||!data.TryGetProperty("cards",out _)||!data.TryGetProperty("days",out _)||data.GetRawText().Length>2000000)return Results.BadRequest();
    var id=user.FindFirstValue(ClaimTypes.NameIdentifier)!;
    var row=await db.Backups.FindAsync(id);
    if(row==null){row=new Backup{UserId=id};db.Backups.Add(row);}
    row.Data=data.GetRawText();row.Modified=DateTime.UtcNow;
    await db.SaveChangesAsync();return Results.Ok(new {row.Modified});
});
api.MapGet("/admin/users",async (ClaimsPrincipal user, School db,UserManager<IdentityUser> users)=>{
    var me=await users.GetUserAsync(user);
    if(me==null||!await users.IsInRoleAsync(me,"Admin"))return Results.Forbid();
    return Results.Ok(await db.Users.Select(x=>new{x.Email,LastBackup=db.Backups.Where(y=>y.UserId==x.Id).Select(y=>(DateTime?)y.Modified).FirstOrDefault()}).ToListAsync());
});
api.MapPost("/chat",async (Chat chat,ClaimsPrincipal user,UserManager<IdentityUser> users,IHttpClientFactory factory)=>{
    var key=config["OPENAI_API_KEY"];
    if(string.IsNullOrWhiteSpace(key))return Results.Problem("AI disabled",statusCode:503);
    var me=await users.GetUserAsync(user);
    if(me==null||!await users.IsInRoleAsync(me,"Tutor"))return Results.Forbid();
    if(chat.Messages is not {Length:>0 and <=12}||chat.Messages.Any(x=>x.Role is not ("user" or "assistant")||x.Content is not {Length:>0 and <=1600})||chat.Mode is not {Length:<50}||chat.Actor is not {Length:<50})return Results.BadRequest();
    var messages=new List<Line>{new("system",$"Teach workplace Mandarin. Role-play a {chat.Actor}. Level or mode: {chat.Mode}. Reply with one short turn. Correct mistakes with natural Mandarin and concise Khmer explanations unless in Chinese only mode. Never invent pronunciation scores.")};
    messages.AddRange(chat.Messages);
    var client=factory.CreateClient();
    client.DefaultRequestHeaders.Authorization=new AuthenticationHeaderValue("Bearer",key);
    var response=await client.PostAsJsonAsync("https://api.openai.com/v1/chat/completions",new {model=config["OPENAI_MODEL"]??"gpt-4.1-mini",messages,max_completion_tokens=350});
    if(!response.IsSuccessStatusCode)return Results.StatusCode(502);
    var result=await response.Content.ReadFromJsonAsync<JsonElement>();
    return Results.Ok(new Line("assistant",result.GetProperty("choices")[0].GetProperty("message").GetProperty("content").GetString()??""));
}).RequireRateLimiting("chat");
app.Run();
record Chat(string Actor,string Mode,Line[] Messages);
record Line(string Role,string Content);
class Backup{
    [System.ComponentModel.DataAnnotations.Key] public string UserId{get;set;}="";
    public IdentityUser User{get;set;}=null!;
    public string Data{get;set;}="";
    public DateTime Modified{get;set;}
}
class School(DbContextOptions<School> opts):IdentityDbContext<IdentityUser>(opts){
    protected override void OnModelCreating(ModelBuilder m){base.OnModelCreating(m);m.Entity<Backup>().HasOne(x=>x.User).WithOne().HasForeignKey<Backup>(x=>x.UserId);}
    public DbSet<Backup> Backups=>Set<Backup>();
}
