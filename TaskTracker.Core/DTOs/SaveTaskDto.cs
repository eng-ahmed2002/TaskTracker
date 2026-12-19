// SaveTaskDto.cs
using System.ComponentModel.DataAnnotations;
using TaskTracker.Core.Enums;

namespace TaskTracker.Core.DTOs;

public class SaveTaskDto
{
    [Required, StringLength(200)]
    public string Title { get; set; } = null!;

    [StringLength(1000)]
    public string? Description { get; set; }

    public TaskPriority Priority { get; set; } = TaskPriority.Medium;
    public DateTime? DueDate { get; set; }
    public string? AssignedToId { get; set; }
}