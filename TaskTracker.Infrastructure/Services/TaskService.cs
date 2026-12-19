// TaskService.cs
using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using TaskTracker.Core.DTOs;
using TaskTracker.Core.Entities;
using TaskTracker.Core.Enums;
using TaskTracker.Core.Interfaces;
using TaskTracker.Infrastructure.Data;

namespace TaskTracker.Infrastructure.Services;

public class TaskService : ITaskService
{
    private readonly AppDbContext _context;

    public TaskService(AppDbContext context)
    {
        _context = context;
    }

    private static readonly Expression<Func<TaskItem, TaskDto>> ToDto = t => new TaskDto
    {
        Id = t.Id,
        Title = t.Title,
        Description = t.Description,
        Status = t.Status,
        Priority = t.Priority,
        DueDate = t.DueDate,
        ProjectId = t.ProjectId,
        AssignedToId = t.AssignedToId,
        AssignedToName = t.AssignedTo != null ? t.AssignedTo.FullName : null,
        CommentsCount = t.Comments.Count,
        CreatedAt = t.CreatedAt
    };

    // هل المستخدم عضو في المشروع؟
    private Task<bool> IsMemberAsync(int projectId, string userId)
        => _context.ProjectMembers.AnyAsync(m => m.ProjectId == projectId && m.UserId == userId);

    public async Task<PagedResult<TaskDto>?> GetAllAsync(int projectId, TaskQueryParams q, string userId)
    {
        if (!await IsMemberAsync(projectId, userId)) return null;

        var query = _context.Tasks.Where(t => t.ProjectId == projectId);

        if (!string.IsNullOrWhiteSpace(q.Search))
            query = query.Where(t => t.Title.Contains(q.Search));

        if (q.Status.HasValue)
            query = query.Where(t => t.Status == q.Status.Value);

        if (q.Priority.HasValue)
            query = query.Where(t => t.Priority == q.Priority.Value);

        query = (q.SortBy?.ToLower(), q.Descending) switch
        {
            ("title", true) => query.OrderByDescending(t => t.Title),
            ("title", false) => query.OrderBy(t => t.Title),
            ("priority", true) => query.OrderByDescending(t => t.Priority),
            ("priority", false) => query.OrderBy(t => t.Priority),
            ("duedate", true) => query.OrderByDescending(t => t.DueDate),
            ("duedate", false) => query.OrderBy(t => t.DueDate),
            (_, true) => query.OrderByDescending(t => t.CreatedAt),
            _ => query.OrderBy(t => t.CreatedAt)
        };

        var total = await query.CountAsync();

        var items = await query
            .Skip((q.Page - 1) * q.PageSize)
            .Take(q.PageSize)
            .Select(ToDto)
            .ToListAsync();

        return new PagedResult<TaskDto>
        {
            Items = items,
            TotalCount = total,
            Page = q.Page,
            PageSize = q.PageSize
        };
    }

    public async Task<TaskDto?> GetByIdAsync(int projectId, int taskId, string userId)
    {
        if (!await IsMemberAsync(projectId, userId)) return null;

        return await _context.Tasks
            .Where(t => t.Id == taskId && t.ProjectId == projectId)
            .Select(ToDto)
            .FirstOrDefaultAsync();
    }

    public async Task<TaskDto?> CreateAsync(int projectId, SaveTaskDto dto, string userId)
    {
        if (!await IsMemberAsync(projectId, userId)) return null;

        // لو بنعيّن التاسك لحد، لازم يكون عضو في المشروع
        if (dto.AssignedToId != null && !await IsMemberAsync(projectId, dto.AssignedToId))
            throw new InvalidOperationException("المستخدم المعيّن مش عضو في المشروع");

        var task = new TaskItem
        {
            Title = dto.Title,
            Description = dto.Description,
            Priority = dto.Priority,
            DueDate = dto.DueDate,
            AssignedToId = dto.AssignedToId,
            ProjectId = projectId
        };

        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();

        return await GetByIdAsync(projectId, task.Id, userId);
    }

    public async Task<TaskDto?> UpdateAsync(int projectId, int taskId, SaveTaskDto dto, string userId)
    {
        if (!await IsMemberAsync(projectId, userId)) return null;

        var task = await _context.Tasks
            .FirstOrDefaultAsync(t => t.Id == taskId && t.ProjectId == projectId);
        if (task == null) return null;

        if (dto.AssignedToId != null && !await IsMemberAsync(projectId, dto.AssignedToId))
            throw new InvalidOperationException("The specified user is not a member of the project");

        task.Title = dto.Title;
        task.Description = dto.Description;
        task.Priority = dto.Priority;
        task.DueDate = dto.DueDate;
        task.AssignedToId = dto.AssignedToId;

        await _context.SaveChangesAsync();
        return await GetByIdAsync(projectId, taskId, userId);
    }

    public async Task<TaskDto?> UpdateStatusAsync(int projectId, int taskId, TaskItemStatus status, string userId)
    {
        if (!await IsMemberAsync(projectId, userId)) return null;

        var task = await _context.Tasks
            .FirstOrDefaultAsync(t => t.Id == taskId && t.ProjectId == projectId);
        if (task == null) return null;

        task.Status = status;
        await _context.SaveChangesAsync();
        return await GetByIdAsync(projectId, taskId, userId);
    }

    public async Task<bool> DeleteAsync(int projectId, int taskId, string userId)
    {
        if (!await IsMemberAsync(projectId, userId)) return false;

        var task = await _context.Tasks
            .FirstOrDefaultAsync(t => t.Id == taskId && t.ProjectId == projectId);
        if (task == null) return false;

        _context.Tasks.Remove(task);
        await _context.SaveChangesAsync();
        return true;
    }
}