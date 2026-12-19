// DTOs/MemberDto.cs
namespace TaskTracker.Core.DTOs;

public class MemberDto
{
    public string UserId { get; set; } = null!;
    public string FullName { get; set; } = null!;
    public string Email { get; set; } = null!;
    public bool IsOwner { get; set; }
}