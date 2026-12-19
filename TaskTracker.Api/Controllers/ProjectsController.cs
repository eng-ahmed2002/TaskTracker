// ProjectsController.cs
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskTracker.Core.DTOs;
using TaskTracker.Core.Interfaces;

namespace TaskTracker.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProjectsController : ControllerBase
{
    private readonly IProjectService _projectService;

    public ProjectsController(IProjectService projectService)
    {
        _projectService = projectService;
    }

    private string UserId => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

    [HttpGet]
    public async Task<ActionResult<List<ProjectDto>>> GetAll()
        => Ok(await _projectService.GetAllAsync(UserId));

    [HttpGet("{id}")]
    public async Task<ActionResult<ProjectDto>> GetById(int id)
    {
        var project = await _projectService.GetByIdAsync(id, UserId);
        return project == null ? NotFound() : Ok(project);
    }

    [HttpPost]
    public async Task<ActionResult<ProjectDto>> Create(SaveProjectDto dto)
    {
        var project = await _projectService.CreateAsync(dto, UserId);
        return CreatedAtAction(nameof(GetById), new { id = project.Id }, project);
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ProjectDto>> Update(int id, SaveProjectDto dto)
    {
        var project = await _projectService.UpdateAsync(id, dto, UserId);
        return project == null ? NotFound() : Ok(project);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
        => await _projectService.DeleteAsync(id, UserId) ? NoContent() : NotFound();

    [HttpGet("{id}/members")]
    public async Task<ActionResult<List<MemberDto>>> GetMembers(int id)
    {
        var members = await _projectService.GetMembersAsync(id, UserId);
        return members == null ? NotFound() : Ok(members);
    }

    [HttpPost("{id}/members")]
    public async Task<ActionResult<MemberDto>> AddMember(int id, AddMemberDto dto)
        => Ok(await _projectService.AddMemberAsync(id, dto.Email, UserId));

    [HttpDelete("{id}/members/{memberUserId}")]
    public async Task<IActionResult> RemoveMember(int id, string memberUserId)
        => await _projectService.RemoveMemberAsync(id, memberUserId, UserId) ? NoContent() : NotFound();
}