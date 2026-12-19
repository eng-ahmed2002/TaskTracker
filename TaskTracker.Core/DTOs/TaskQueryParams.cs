// TaskQueryParams.cs  (بارامترات البحث والفلترة)
using TaskTracker.Core.Enums;

namespace TaskTracker.Core.DTOs;

public class TaskQueryParams
{
    private const int MaxPageSize = 50;
    private int _pageSize = 10;

    public int Page { get; set; } = 1;

    public int PageSize
    {
        get => _pageSize;
        set => _pageSize = value > MaxPageSize ? MaxPageSize : value;
    }

    public string? Search { get; set; }
    public TaskItemStatus? Status { get; set; }
    public TaskPriority? Priority { get; set; }
    public string? SortBy { get; set; }      // title / priority / dueDate / createdAt
    public bool Descending { get; set; } = true;
}