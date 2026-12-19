// TaskDto.cs
using TaskTracker.Core.Enums;

namespace TaskTracker.Core.DTOs;

public class TaskDto
{
    public int Id { get; set; }
    public string Title { get; set; } = null!;
    public string? Description { get; set; }
    public TaskItemStatus Status { get; set; }
    public TaskPriority Priority { get; set; }
    public DateTime? DueDate { get; set; }
    public int ProjectId { get; set; }
    public string? AssignedToId { get; set; }
    public string? AssignedToName { get; set; }
    public int CommentsCount { get; set; }
    public DateTime CreatedAt { get; set; }
}