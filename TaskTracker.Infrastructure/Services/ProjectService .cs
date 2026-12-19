// ProjectService.cs
using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using TaskTracker.Core.DTOs;
using TaskTracker.Core.Entities;
using TaskTracker.Core.Interfaces;
using TaskTracker.Infrastructure.Data;

namespace TaskTracker.Infrastructure.Services;

public class ProjectService : IProjectService
{
    private readonly AppDbContext _context;

    public ProjectService(AppDbContext context)
    {
        _context = context;
    }

    // تحويل Project لـ ProjectDto (EF بيترجمه لـ SQL)
    private static readonly Expression<Func<Project, ProjectDto>> ToDto = p => new ProjectDto
    {
        Id = p.Id,
        Name = p.Name,
        Description = p.Description,
        OwnerId = p.OwnerId,
        OwnerName = p.Owner.FullName,
        MembersCount = p.Members.Count,
        TasksCount = p.Tasks.Count,
        CreatedAt = p.CreatedAt
    };

    public async Task<List<ProjectDto>> GetAllAsync(string userId)
    {
        return await _context.Projects
            .Where(p => p.Members.Any(m => m.UserId == userId))
            .OrderByDescending(p => p.CreatedAt)
            .Select(ToDto)
            .ToListAsync();
    }

    public async Task<ProjectDto?> GetByIdAsync(int id, string userId)
    {
        return await _context.Projects
            .Where(p => p.Id == id && p.Members.Any(m => m.UserId == userId))
            .Select(ToDto)
            .FirstOrDefaultAsync();
    }

    public async Task<ProjectDto> CreateAsync(SaveProjectDto dto, string userId)
    {
        var project = new Project
        {
            Name = dto.Name,
            Description = dto.Description,
            OwnerId = userId
        };

        // صاحب المشروع يتضاف كعضو تلقائياً
        project.Members.Add(new ProjectMember { UserId = userId });

        _context.Projects.Add(project);
        await _context.SaveChangesAsync();

        return (await GetByIdAsync(project.Id, userId))!;
    }

    public async Task<ProjectDto?> UpdateAsync(int id, SaveProjectDto dto, string userId)
    {
        var project = await _context.Projects
            .FirstOrDefaultAsync(p => p.Id == id && p.OwnerId == userId);

        if (project == null) return null;

        project.Name = dto.Name;
        project.Description = dto.Description;
        await _context.SaveChangesAsync();

        return await GetByIdAsync(id, userId);
    }

    public async Task<bool> DeleteAsync(int id, string userId)
    {
        var project = await _context.Projects
            .FirstOrDefaultAsync(p => p.Id == id && p.OwnerId == userId);

        if (project == null) return false;

        _context.Projects.Remove(project);
        await _context.SaveChangesAsync();
        return true;
    }
    public async Task<List<MemberDto>?> GetMembersAsync(int projectId, string userId)
    {
        var isMember = await _context.ProjectMembers
            .AnyAsync(m => m.ProjectId == projectId && m.UserId == userId);
        if (!isMember) return null;

        return await _context.ProjectMembers
            .Where(m => m.ProjectId == projectId)
            .Select(m => new MemberDto
            {
                UserId = m.UserId,
                FullName = m.User.FullName,
                Email = m.User.Email!,
                IsOwner = m.UserId == m.Project.OwnerId
            })
            .ToListAsync();
    }

    public async Task<MemberDto> AddMemberAsync(int projectId, string email, string userId)
    {
        var project = await _context.Projects
            .FirstOrDefaultAsync(p => p.Id == projectId && p.OwnerId == userId)
            ?? throw new KeyNotFoundException("The project does not exist.");

        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Email == email)
            ?? throw new InvalidOperationException("There is no user with this email.");

        var alreadyMember = await _context.ProjectMembers
            .AnyAsync(m => m.ProjectId == projectId && m.UserId == user.Id);
        if (alreadyMember)
            throw new InvalidOperationException("This user is already a member");

        _context.ProjectMembers.Add(new ProjectMember { ProjectId = projectId, UserId = user.Id });
        await _context.SaveChangesAsync();

        return new MemberDto
        {
            UserId = user.Id,
            FullName = user.FullName,
            Email = user.Email!,
            IsOwner = user.Id == project.OwnerId
        };
    }

    public async Task<bool> RemoveMemberAsync(int projectId, string memberUserId, string userId)
    {
        var project = await _context.Projects
            .FirstOrDefaultAsync(p => p.Id == projectId && p.OwnerId == userId);
        if (project == null) return false;

        if (memberUserId == project.OwnerId)
            throw new InvalidOperationException("You can't remove the project owner.");

        var member = await _context.ProjectMembers
            .FirstOrDefaultAsync(m => m.ProjectId == projectId && m.UserId == memberUserId);
        if (member == null) return false;

        _context.ProjectMembers.Remove(member);
        await _context.SaveChangesAsync();
        return true;
    }
}