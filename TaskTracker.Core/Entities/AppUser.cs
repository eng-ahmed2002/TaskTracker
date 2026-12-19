using Microsoft.AspNetCore.Identity;

namespace TaskTracker.Core.Entities;

public class AppUser : IdentityUser
{
    public string FullName { get; set; } = null!;
}