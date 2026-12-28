sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "SprintBoardLite/model/formatter",
    "SprintBoardLite/service/TaskService",
  ],
  function (Controller, Fragment, JSONModel, MessageBox, MessageToast, formatter, TaskService,) 
  {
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

        if (!Array.isArray(aTasks)) {
          console.log("Waiting for tasks data...");
          return;
        }

        const oStatistics = TaskService.calculateStatistics(aTasks);

        this.getView().getModel("stats").setData(oStatistics);

        console.log("Tasks loaded:", aTasks.length);
        console.log("Statistics updated:", oStatistics);
      },

      onSearch: function () {
        this._applyFilters();
      },

      onFilterChange: function () {
        this._applyFilters();
      },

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

        // Filter tasks.
        let aFilteredTasks = TaskService.filterTasks(
          aTasks,
          sSearch,
          sStatus,
          sCategory,
        );

        // Apply sorting.
        aFilteredTasks = TaskService.sortTasks(aFilteredTasks, this._sortMode);

        // Read page size.
        const sSelectedSize = this.byId("pageSizeSelect").getSelectedKey();

        const iPageSize =
          sSelectedSize === "all"
            ? Math.max(aFilteredTasks.length, 1)
            : Number(sSelectedSize);

        const iCurrentPage = oPageModel.getProperty("/currentPage");

        // Calculate pagination.
        const oPagination = TaskService.paginateTasks(
          aFilteredTasks,
          iPageSize,
          iCurrentPage,
        );

        // Update page model.
        oPageModel.setData(oPagination);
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

      onSaveTask: function () {
        const oDialogModel = this._oDialog.getModel("dialog");

        const oTaskData = {
          id: oDialogModel.getProperty("/id"),
          title: oDialogModel.getProperty("/title"),
          category: oDialogModel.getProperty("/category"),
          priorityIndex: oDialogModel.getProperty("/priorityIndex"),
          dueDate: oDialogModel.getProperty("/dueDate"),
          description: oDialogModel.getProperty("/description"),
          favorite: oDialogModel.getProperty("/favorite"),
        };

        // Validate task data.
        const oValidation = TaskService.validateTask(oTaskData);

        if (!oValidation.valid) {
          MessageBox.error(oValidation.message);
          return;
        }

        const oTaskModel = this.getOwnerComponent().getModel("tasks");
        const aTasks = oTaskModel.getProperty("/tasks");

        const bEditMode = oDialogModel.getProperty("/editMode");

        const bSaved = TaskService.saveTask(aTasks, oTaskData, bEditMode);

        if (!bSaved) {
          MessageBox.error("Unable to find the task to update.");
          return;
        }

        MessageToast.show(bEditMode ? "Task Updated" : "Task Created");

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
