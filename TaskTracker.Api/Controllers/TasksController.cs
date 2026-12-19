using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskTracker.Core.DTOs;
using TaskTracker.Core.Interfaces;

namespace TaskTracker.Api.Controllers;

[ApiController]
[Route("api/projects/{projectId}/tasks")]
[Authorize]
public class TasksController : ControllerBase
{
    private readonly ITaskService _taskService;

    public TasksController(ITaskService taskService)
    {
        _taskService = taskService;
    }

    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    [HttpGet]
    public async Task<ActionResult<PagedResult<TaskDto>>> GetAll(
        int projectId, [FromQuery] TaskQueryParams query)
    {
        var result = await _taskService.GetAllAsync(projectId, query, UserId);
        return result == null ? NotFound() : Ok(result);
    }

    [HttpGet("{taskId}")]
    public async Task<ActionResult<TaskDto>> GetById(int projectId, int taskId)
    {
        var task = await _taskService.GetByIdAsync(projectId, taskId, UserId);
        return task == null ? NotFound() : Ok(task);
    }

    [HttpPost]
    public async Task<ActionResult<TaskDto>> Create(int projectId, SaveTaskDto dto)
    {
        var task = await _taskService.CreateAsync(projectId, dto, UserId);
        return task == null
            ? NotFound()
            : CreatedAtAction(nameof(GetById), new { projectId, taskId = task.Id }, task);
    }

    [HttpPut("{taskId}")]
    public async Task<ActionResult<TaskDto>> Update(int projectId, int taskId, SaveTaskDto dto)
    {
        var task = await _taskService.UpdateAsync(projectId, taskId, dto, UserId);
        return task == null ? NotFound() : Ok(task);
    }

    [HttpPatch("{taskId}/status")]
    public async Task<ActionResult<TaskDto>> UpdateStatus(
        int projectId, int taskId, UpdateTaskStatusDto dto)
    {
        var task = await _taskService.UpdateStatusAsync(projectId, taskId, dto.Status, UserId);
        return task == null ? NotFound() : Ok(task);
    }

    [HttpDelete("{taskId}")]
    public async Task<IActionResult> Delete(int projectId, int taskId)
        => await _taskService.DeleteAsync(projectId, taskId, UserId) ? NoContent() : NotFound();
}