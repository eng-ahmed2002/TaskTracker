// DTOs/AddMemberDto.cs
using System.ComponentModel.DataAnnotations;

namespace TaskTracker.Core.DTOs;

public class AddMemberDto
{
    [Required, EmailAddress]
    public string Email { get; set; } = null!;
}