// CommentDto.cs
namespace TaskTracker.Core.DTOs;

public class CommentDto
{
    public int Id { get; set; }
    public string Content { get; set; } = null!;
    public int TaskItemId { get; set; }
    public string AuthorId { get; set; } = null!;
    public string AuthorName { get; set; } = null!;
    public DateTime CreatedAt { get; set; }
}