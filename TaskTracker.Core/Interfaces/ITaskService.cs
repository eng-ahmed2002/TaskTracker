// ITaskService.cs
using TaskTracker.Core.DTOs;
using TaskTracker.Core.Enums;

namespace TaskTracker.Core.Interfaces;

public interface ITaskService
{
    Task<PagedResult<TaskDto>?> GetAllAsync(int projectId, TaskQueryParams query, string userId);
    Task<TaskDto?> GetByIdAsync(int projectId, int taskId, string userId);
    Task<TaskDto?> CreateAsync(int projectId, SaveTaskDto dto, string userId);
    Task<TaskDto?> UpdateAsync(int projectId, int taskId, SaveTaskDto dto, string userId);
    Task<TaskDto?> UpdateStatusAsync(int projectId, int taskId, TaskItemStatus status, string userId);
    Task<bool> DeleteAsync(int projectId, int taskId, string userId);
}