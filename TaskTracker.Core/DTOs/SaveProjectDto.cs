using System.ComponentModel.DataAnnotations;

namespace TaskTracker.Core.DTOs;

public class SaveProjectDto
{
    [Required, StringLength(100)]
    public string Name { get; set; } = null!;

    [StringLength(500)]
    public string? Description { get; set; }
}