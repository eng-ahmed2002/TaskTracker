// IProjectService.cs
using TaskTracker.Core.DTOs;

namespace TaskTracker.Core.Interfaces;

public interface IProjectService
{
    Task<List<ProjectDto>> GetAllAsync(string userId);
    Task<ProjectDto?> GetByIdAsync(int id, string userId);
    Task<ProjectDto> CreateAsync(SaveProjectDto dto, string userId);
    Task<ProjectDto?> UpdateAsync(int id, SaveProjectDto dto, string userId);
    Task<bool> DeleteAsync(int id, string userId);
    Task<List<MemberDto>?> GetMembersAsync(int projectId, string userId);
    Task<MemberDto> AddMemberAsync(int projectId, string email, string userId);
    Task<bool> RemoveMemberAsync(int projectId, string memberUserId, string userId);
}