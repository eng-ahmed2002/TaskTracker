// ICommentService.cs
using TaskTracker.Core.DTOs;

namespace TaskTracker.Core.Interfaces;

public interface ICommentService
{
    Task<List<CommentDto>?> GetAllAsync(int projectId, int taskId, string userId);
    Task<CommentDto?> CreateAsync(int projectId, int taskId, SaveCommentDto dto, string userId);
    Task<bool> DeleteAsync(int projectId, int taskId, int commentId, string userId);
}