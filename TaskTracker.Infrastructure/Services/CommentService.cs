// CommentService.cs
using Microsoft.EntityFrameworkCore;
using TaskTracker.Core.DTOs;
using TaskTracker.Core.Entities;
using TaskTracker.Core.Interfaces;
using TaskTracker.Infrastructure.Data;

namespace TaskTracker.Infrastructure.Services;

public class CommentService : ICommentService
{
    private readonly AppDbContext _context;

    public CommentService(AppDbContext context)
    {
        _context = context;
    }

    // لازم المستخدم يكون عضو في المشروع، والتاسك يكون تابع للمشروع ده
    private async Task<bool> CanAccessTaskAsync(int projectId, int taskId, string userId)
    {
        var isMember = await _context.ProjectMembers
            .AnyAsync(m => m.ProjectId == projectId && m.UserId == userId);
        if (!isMember) return false;

        return await _context.Tasks
            .AnyAsync(t => t.Id == taskId && t.ProjectId == projectId);
    }

    public async Task<List<CommentDto>?> GetAllAsync(int projectId, int taskId, string userId)
    {
        if (!await CanAccessTaskAsync(projectId, taskId, userId)) return null;

        return await _context.Comments
            .Where(c => c.TaskItemId == taskId)
            .OrderBy(c => c.CreatedAt)
            .Select(c => new CommentDto
            {
                Id = c.Id,
                Content = c.Content,
                TaskItemId = c.TaskItemId,
                AuthorId = c.AuthorId,
                AuthorName = c.Author.FullName,
                CreatedAt = c.CreatedAt
            })
            .ToListAsync();
    }

    public async Task<CommentDto?> CreateAsync(int projectId, int taskId, SaveCommentDto dto, string userId)
    {
        if (!await CanAccessTaskAsync(projectId, taskId, userId)) return null;

        var comment = new Comment
        {
            Content = dto.Content,
            TaskItemId = taskId,
            AuthorId = userId
        };

        _context.Comments.Add(comment);
        await _context.SaveChangesAsync();

        var authorName = await _context.Users
            .Where(u => u.Id == userId)
            .Select(u => u.FullName)
            .FirstAsync();

        return new CommentDto
        {
            Id = comment.Id,
            Content = comment.Content,
            TaskItemId = taskId,
            AuthorId = userId,
            AuthorName = authorName,
            CreatedAt = comment.CreatedAt
        };
    }

    public async Task<bool> DeleteAsync(int projectId, int taskId, int commentId, string userId)
    {
        if (!await CanAccessTaskAsync(projectId, taskId, userId)) return false;

        // صاحب التعليق بس هو اللي يمسحه
        var comment = await _context.Comments
            .FirstOrDefaultAsync(c => c.Id == commentId && c.TaskItemId == taskId && c.AuthorId == userId);
        if (comment == null) return false;

        _context.Comments.Remove(comment);
        await _context.SaveChangesAsync();
        return true;
    }
}