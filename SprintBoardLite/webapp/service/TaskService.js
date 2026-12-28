sap.ui.define([], function () {
  "use strict";

  return {
    // Calculate task statistics.
    calculateStatistics: function (aTasks) {
      const iOpen = aTasks.filter(function (oTask) {
        return oTask.status === "Open";
      }).length;

      const iDone = aTasks.filter(function (oTask) {
        return oTask.status === "Done";
      }).length;

      const oToday = new Date();
      oToday.setHours(0, 0, 0, 0);

      const oWeekEnd = new Date(oToday);
      oWeekEnd.setDate(oWeekEnd.getDate() + 7);

      const iDueThisWeek = aTasks.filter(function (oTask) {
        if (!oTask.dueDate) {
          return false;
        }

        const oDueDate = new Date(oTask.dueDate);

        return (
          !isNaN(oDueDate.getTime()) &&
          oDueDate >= oToday &&
          oDueDate <= oWeekEnd
        );
      }).length;

      return {
        open: iOpen,
        done: iDone,
        dueThisWeek: iDueThisWeek,
      };
    },

    // Filter tasks using search, status and category.
    filterTasks: function (aTasks, sSearch, sStatus, sCategory) {
      return aTasks.filter(function (oTask) {
        const bMatchesSearch = oTask.title.toLowerCase().includes(sSearch);

        const bMatchesStatus = !sStatus || oTask.status === sStatus;

        const bMatchesCategory = !sCategory || oTask.category === sCategory;

        return bMatchesSearch && bMatchesStatus && bMatchesCategory;
      });
    },

    // Sort tasks based on the selected mode.
    sortTasks: function (aTasks, sSortMode) {
      if (sSortMode === "dueDate") {
        aTasks.sort(function (a, b) {
          return a.dueDate.localeCompare(b.dueDate);
        });
      } else if (sSortMode === "category") {
        aTasks.sort(function (a, b) {
          return a.category.localeCompare(b.category);
        });
      }

      return aTasks;
    },

    // Calculate pagination and return visible tasks.
    paginateTasks: function (aTasks, iPageSize, iCurrentPage) {
      const iTotalTasks = aTasks.length;

      const iTotalPages = Math.max(1, Math.ceil(iTotalTasks / iPageSize));

      iCurrentPage = Math.min(Math.max(iCurrentPage, 1), iTotalPages);

      const iStartIndex = (iCurrentPage - 1) * iPageSize;

      const aVisibleTasks = aTasks.slice(iStartIndex, iStartIndex + iPageSize);

      return {
        tasks: aVisibleTasks,
        pageSize: iPageSize,
        currentPage: iCurrentPage,
        totalPages: iTotalPages,
        totalTasks: iTotalTasks,
        startItem: iTotalTasks === 0 ? 0 : iStartIndex + 1,
        endItem: Math.min(iStartIndex + iPageSize, iTotalTasks),
      };
    },

    // Create or update a task.
    saveTask: function (aTasks, oTaskData, bEditMode) {
      const iPriorityIndex = oTaskData.priorityIndex;

      const sPriority =
        iPriorityIndex === 0 ? "Low" : iPriorityIndex === 1 ? "Medium" : "High";

      if (bEditMode) {
        // Update existing task.
        const oExistingTask = aTasks.find(function (oTask) {
          return oTask.id === oTaskData.id;
        });

        if (!oExistingTask) {
          return false;
        }

        oExistingTask.title = oTaskData.title;
        oExistingTask.category = oTaskData.category;
        oExistingTask.dueDate = oTaskData.dueDate;
        oExistingTask.description = oTaskData.description;
        oExistingTask.favorite = oTaskData.favorite;
        oExistingTask.priority = sPriority;

        return true;
      }

      // Create a new task.
      aTasks.push({
        id: "T" + (aTasks.length + 101),
        title: oTaskData.title,
        category: oTaskData.category,
        priority: sPriority,
        status: "Open",
        dueDate: oTaskData.dueDate,
        description: oTaskData.description,
        favorite: oTaskData.favorite,
      });

      return true;
    },

    // Validate task data before saving.
    validateTask: function (oTaskData) {
      const sTitle = oTaskData.title ? oTaskData.title.trim() : "";

      if (sTitle.length < 4 || sTitle.length > 70) {
        return {
          valid: false,
          message: "Title must contain 4 to 70 characters.",
        };
      }

      if (!oTaskData.category) {
        return {
          valid: false,
          message: "Category is required.",
        };
      }

      if (!oTaskData.dueDate) {
        return {
          valid: false,
          message: "Due Date is required.",
        };
      }

      return {
        valid: true,
        message: "",
      };
    },
  };
});
