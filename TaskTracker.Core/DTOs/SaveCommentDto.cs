// SaveCommentDto.cs
using System.ComponentModel.DataAnnotations;

namespace TaskTracker.Core.DTOs;

public class SaveCommentDto
{
    [Required, StringLength(1000)]
    public string Content { get; set; } = null!;
}