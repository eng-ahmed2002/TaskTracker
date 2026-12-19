// ProjectDto.cs
namespace TaskTracker.Core.DTOs;

public class ProjectDto
{
    public int Id { get; set; }
    public string Name { get; set; } = null!;
    public string? Description { get; set; }
    public string OwnerId { get; set; } = null!;
    public string OwnerName { get; set; } = null!;
    public int MembersCount { get; set; }
    public int TasksCount { get; set; }
    public DateTime CreatedAt { get; set; }
}