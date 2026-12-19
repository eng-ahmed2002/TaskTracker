namespace TaskTracker.Core.Entities;

public class Comment : BaseEntity
{
    public string Content { get; set; } = null!;

    public int TaskItemId { get; set; }
    public TaskItem TaskItem { get; set; } = null!;

    public string AuthorId { get; set; } = null!;
    public AppUser Author { get; set; } = null!;
}