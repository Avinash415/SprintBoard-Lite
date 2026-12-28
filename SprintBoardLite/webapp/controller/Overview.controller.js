sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "SprintBoardLite/model/formatter",
  ],
  function (
    Controller,
    Fragment,
    JSONModel,
    Filter,
    FilterOperator,
    Sorter,
    MessageBox,
    MessageToast,
    formatter,
  ) {
    "use strict";

    return Controller.extend("SprintBoardLite.controller.Overview", {
      formatter: formatter,

      onInit: function () {
        const oTasksModel = this.getOwnerComponent().getModel("tasks");

        // Initialize statistics model.
        const oStatsModel = new JSONModel({
          open: 0,
          done: 0,
          dueThisWeek: 0,
        });

        // Initialize pagination model.
        this.getView().setModel(
          new JSONModel({
            tasks: [],
            pageSize: 10,
            currentPage: 1,
            totalPages: 1,
            totalTasks: 0,
            startItem: 0,
            endItem: 0,
          }),
          "page",
        );

        this.getView().setModel(oStatsModel, "stats");

        if (!oTasksModel) {
          console.error("Tasks model not found");
          return;
        }

        // Update statistics after JSON data is loaded.
        oTasksModel.attachRequestCompleted(() => {
          this._updateStatistics();
          this._refreshTaskPage();
        });

        const oRouter = this.getOwnerComponent().getRouter();

        oRouter
          .getRoute("Overview")
          .attachPatternMatched(this._onOverviewMatched, this);

        // Initial update.
        this._updateStatistics();
        this._refreshTaskPage();
      },

      _onOverviewMatched: function () {
        this._updateStatistics();
        this._refreshTaskPage();
      },

      _updateStatistics: function () {
        const oTasksModel = this.getOwnerComponent().getModel("tasks");

        if (!oTasksModel) {
          console.error("Tasks model unavailable");
          return;
        }

        const aTasks = oTasksModel.getProperty("/tasks");

        // Wait until task data is available.
        if (!Array.isArray(aTasks)) {
          console.log("Waiting for tasks data...");
          return;
        }

        // Count open and completed tasks.
        const iOpen = aTasks.filter(function (oTask) {
          return oTask.status === "Open";
        }).length;

        const iDone = aTasks.filter(function (oTask) {
          return oTask.status === "Done";
        }).length;

        // Calculate the next seven days.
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

        // Update statistics model.
        this.getView().getModel("stats").setData({
          open: iOpen,
          done: iDone,
          dueThisWeek: iDueThisWeek,
        });

        console.log("Tasks loaded:", aTasks.length);

        console.log("Statistics updated:", {
          open: iOpen,
          done: iDone,
          dueThisWeek: iDueThisWeek,
        });
      },

      onSearch: function () {
        this._applyFilters();
      },

      onFilterChange: function () {
        this._applyFilters();
      },

      // _applyFilters: function () {
      //   const oBinding = this.byId("taskTable").getBinding("items");

      //   const sSearch = this.byId("searchField").getValue();
      //   const sStatus = this.byId("statusFilter").getSelectedKey();
      //   const sCategory = this.byId("categoryFilter").getSelectedKey();

      //   const aFilters = [];

      //   // Search by task title.
      //   if (sSearch) {
      //     aFilters.push(new Filter("title", FilterOperator.Contains, sSearch));
      //   }

      //   // Filter by status.
      //   if (sStatus) {
      //     aFilters.push(new Filter("status", FilterOperator.EQ, sStatus));
      //   }

      //   // Filter by category.
      //   if (sCategory) {
      //     aFilters.push(new Filter("category", FilterOperator.EQ, sCategory));
      //   }

      //   oBinding.filter(aFilters);
      // },

      _applyFilters: function () {
        this.getView().getModel("page").setProperty("/currentPage", 1);
        this._refreshTaskPage();
      },

      _refreshTaskPage: function () {
        const oTasksModel = this.getOwnerComponent().getModel("tasks");
        const oPageModel = this.getView().getModel("page");

        if (!oTasksModel || !oPageModel) {
          return;
        }

        const aTasks = oTasksModel.getProperty("/tasks") || [];

        // Read search and filter values.
        const sSearch = this.byId("searchField")
          .getValue()
          .trim()
          .toLowerCase();
        const sStatus = this.byId("statusFilter").getSelectedKey();
        const sCategory = this.byId("categoryFilter").getSelectedKey();

        // Apply filters.
        let aFilteredTasks = aTasks.filter(function (oTask) {
          const bMatchesSearch = oTask.title.toLowerCase().includes(sSearch);
          const bMatchesStatus = !sStatus || oTask.status === sStatus;
          const bMatchesCategory = !sCategory || oTask.category === sCategory;

          return bMatchesSearch && bMatchesStatus && bMatchesCategory;
        });

        // Apply sorting or grouping.
        if (this._sortMode === "dueDate") {
          aFilteredTasks.sort(function (a, b) {
            return a.dueDate.localeCompare(b.dueDate);
          });
        } else if (this._sortMode === "category") {
          aFilteredTasks.sort(function (a, b) {
            return a.category.localeCompare(b.category);
          });
        }

        // Calculate pagination.
        const sSelectedSize = this.byId("pageSizeSelect").getSelectedKey();

        const iPageSize =
          sSelectedSize === "all"
            ? Math.max(aFilteredTasks.length, 1)
            : Number(sSelectedSize);

        const iTotalTasks = aFilteredTasks.length;
        const iTotalPages = Math.max(1, Math.ceil(iTotalTasks / iPageSize));

        let iCurrentPage = oPageModel.getProperty("/currentPage");

        // Keep the current page within valid limits.
        iCurrentPage = Math.min(Math.max(iCurrentPage, 1), iTotalPages);

        const iStartIndex = (iCurrentPage - 1) * iPageSize;
        const aVisibleTasks = aFilteredTasks.slice(
          iStartIndex,
          iStartIndex + iPageSize,
        );

        // Update pagination model.
        oPageModel.setData({
          tasks: aVisibleTasks,
          pageSize: iPageSize,
          currentPage: iCurrentPage,
          totalPages: iTotalPages,
          totalTasks: iTotalTasks,
          startItem: iTotalTasks === 0 ? 0 : iStartIndex + 1,
          endItem: Math.min(iStartIndex + iPageSize, iTotalTasks),
        });
      },

      onPageSizeChange: function () {
        this.getView().getModel("page").setProperty("/currentPage", 1);
        this._refreshTaskPage();
      },

      onPreviousPage: function () {
        const oPageModel = this.getView().getModel("page");
        const iCurrentPage = oPageModel.getProperty("/currentPage");

        if (iCurrentPage > 1) {
          oPageModel.setProperty("/currentPage", iCurrentPage - 1);
          this._refreshTaskPage();
        }
      },

      onNextPage: function () {
        const oPageModel = this.getView().getModel("page");
        const iCurrentPage = oPageModel.getProperty("/currentPage");
        const iTotalPages = oPageModel.getProperty("/totalPages");

        if (iCurrentPage < iTotalPages) {
          oPageModel.setProperty("/currentPage", iCurrentPage + 1);
          this._refreshTaskPage();
        }
      },

      onSort: function () {
        this._sortMode = "dueDate";

        this._refreshTaskPage();

        MessageToast.show("Sorted by Due Date");
      },

      onGroup: function () {
        this._sortMode = "category";

        this._refreshTaskPage();

        MessageToast.show("Grouped by Category");
      },

      onReset: function () {
        this.byId("searchField").setValue("");
        this.byId("statusFilter").setSelectedKey("");
        this.byId("categoryFilter").setSelectedKey("");
        this.byId("pageSizeSelect").setSelectedKey("10");

        this._sortMode = null;

        this.getView().getModel("page").setProperty("/currentPage", 1);

        this._refreshTaskPage();

        MessageToast.show("Filters Reset");
      },

      onTaskPress: function (oEvent) {
        const sTaskId = oEvent
          .getSource()
          .getBindingContext("page")
          .getProperty("id");

        this.getOwnerComponent().getRouter().navTo("Detail", {
          taskId: sTaskId,
        });
      },

      onNewTask: async function () {
        // Create dialog only once and reuse it.
        if (!this._oDialog) {
          this._oDialog = await Fragment.load({
            name: "SprintBoardLite.fragment.TaskEditor",
            controller: this,
          });

          this.getView().addDependent(this._oDialog);
        }

        // Initialize empty task form.
        const oDialogModel = new JSONModel({
          dialogTitle: "Create Task",
          title: "",
          category: "",
          priorityIndex: 1,
          dueDate: "",
          description: "",
          favorite: false,
          editMode: false,
        });

        this._oDialog.setModel(oDialogModel, "dialog");
        this._oDialog.open();
      },

      _validateTask: function () {
        const oDialogModel = this._oDialog.getModel("dialog");

        const sTitle = oDialogModel.getProperty("/title");

        if (!sTitle || sTitle.length < 4 || sTitle.length > 70) {
          MessageBox.error("Title must contain 4 to 70 characters.");
          return false;
        }

        const sCategory = oDialogModel.getProperty("/category");

        if (!sCategory) {
          MessageBox.error("Category is required.");
          return false;
        }

        const sDueDate = oDialogModel.getProperty("/dueDate");

        if (!sDueDate) {
          MessageBox.error("Due Date is required.");
          return false;
        }

        return true;
      },

      onSaveTask: function () {
        if (!this._validateTask()) {
          return;
        }

        const oDialogModel = this._oDialog.getModel("dialog");

        const oTaskModel = this.getOwnerComponent().getModel("tasks");
        const aTasks = oTaskModel.getProperty("/tasks");

        const bEditMode = oDialogModel.getProperty("/editMode");
        const iPriorityIndex = oDialogModel.getProperty("/priorityIndex");

        const sPriority =
          iPriorityIndex === 0
            ? "Low"
            : iPriorityIndex === 1
              ? "Medium"
              : "High";

        if (bEditMode) {
          // Update existing task.
          const sId = oDialogModel.getProperty("/id");

          const oExistingTask = aTasks.find(function (oTask) {
            return oTask.id === sId;
          });

          if (oExistingTask) {
            oExistingTask.title = oDialogModel.getProperty("/title");
            oExistingTask.category = oDialogModel.getProperty("/category");
            oExistingTask.dueDate = oDialogModel.getProperty("/dueDate");
            oExistingTask.description =
              oDialogModel.getProperty("/description");
            oExistingTask.favorite = oDialogModel.getProperty("/favorite");
            oExistingTask.priority = sPriority;
          }

          MessageToast.show("Task Updated");
        } else {
          // Create a new task.
          aTasks.push({
            id: "T" + (aTasks.length + 101),
            title: oDialogModel.getProperty("/title"),
            category: oDialogModel.getProperty("/category"),
            priority: sPriority,
            status: "Open",
            dueDate: oDialogModel.getProperty("/dueDate"),
            description: oDialogModel.getProperty("/description"),
            favorite: oDialogModel.getProperty("/favorite"),
          });

          MessageToast.show("Task Created");
        }

        // Refresh task data and statistics.
        oTaskModel.refresh(true);
        this._updateStatistics();
        this._refreshTaskPage();

        MessageToast.show("Task created successfully");

        this._oDialog.close();
      },

      onCancelDialog: function () {
        if (this._oDialog) {
          this._oDialog.close();
        }
      },
    });
  },
);
