// UpdateTaskStatusDto.cs
using TaskTracker.Core.Enums;

namespace TaskTracker.Core.DTOs;

public class UpdateTaskStatusDto
{
    public TaskItemStatus Status { get; set; }
}