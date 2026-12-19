// CommentsController.cs
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskTracker.Core.DTOs;
using TaskTracker.Core.Interfaces;

namespace TaskTracker.Api.Controllers;

[ApiController]
[Route("api/projects/{projectId}/tasks/{taskId}/comments")]
[Authorize]
public class CommentsController : ControllerBase
{
    private readonly ICommentService _commentService;

    public CommentsController(ICommentService commentService)
    {
        _commentService = commentService;
    }

    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    [HttpGet]
    public async Task<ActionResult<List<CommentDto>>> GetAll(int projectId, int taskId)
    {
        var comments = await _commentService.GetAllAsync(projectId, taskId, UserId);
        return comments == null ? NotFound() : Ok(comments);
    }

    [HttpPost]
    public async Task<ActionResult<CommentDto>> Create(int projectId, int taskId, SaveCommentDto dto)
    {
        var comment = await _commentService.CreateAsync(projectId, taskId, dto, UserId);
        return comment == null ? NotFound() : Ok(comment);
    }

    [HttpDelete("{commentId}")]
    public async Task<IActionResult> Delete(int projectId, int taskId, int commentId)
        => await _commentService.DeleteAsync(projectId, taskId, commentId, UserId) ? NoContent() : NotFound();
}