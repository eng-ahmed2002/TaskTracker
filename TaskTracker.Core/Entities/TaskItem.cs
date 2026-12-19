using System.Xml.Linq;
using TaskTracker.Core.Enums;

namespace TaskTracker.Core.Entities;

public class TaskItem : BaseEntity
{
    public string Title { get; set; } = null!;
    public string? Description { get; set; }
    public TaskItemStatus Status { get; set; } = TaskItemStatus.ToDo;
    public TaskPriority Priority { get; set; } = TaskPriority.Medium;
    public DateTime? DueDate { get; set; }

    public int ProjectId { get; set; }
    public Project Project { get; set; } = null!;

    public string? AssignedToId { get; set; }
    public AppUser? AssignedTo { get; set; }

    public ICollection<Comment> Comments { get; set; } = new List<Comment>();
}