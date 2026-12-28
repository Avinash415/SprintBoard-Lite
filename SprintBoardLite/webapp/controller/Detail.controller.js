sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/ui/core/routing/History",
    "sap/ui/core/Fragment",
    "SprintBoardLite/service/TaskService",
  ],
  function ( Controller, JSONModel, MessageBox, MessageToast, History, Fragment, TaskService,) 
  {
    "use strict";

    return Controller.extend("SprintBoardLite.controller.Detail", {
      onInit: function () {
        const oRouter = this.getOwnerComponent().getRouter();

        oRouter
          .getRoute("Detail")
          .attachPatternMatched(this._onObjectMatched, this);
      },

      _onObjectMatched: function (oEvent) {
        const sTaskId = oEvent.getParameter("arguments").taskId;

        const aTasks = this.getOwnerComponent()
          .getModel("tasks")
          .getProperty("/tasks");

        const oTask = aTasks.find(function (oItem) {
          return oItem.id === sTaskId;
        });

        if (!oTask) {
          MessageBox.error("Task not found");

          this.getOwnerComponent().getRouter().navTo("Overview");

          return;
        }

        const oDetailModel = new JSONModel(oTask);

        this.getView().setModel(oDetailModel, "detail");
      },

      formatDate: function (sDate) {
        if (!sDate) {
          return "";
        }

        const aParts = sDate.split("-");

        if (aParts.length !== 3) {
          return sDate;
        }

        const oDate = new Date(
          Number(aParts[0]),
          Number(aParts[1]) - 1,
          Number(aParts[2]),
        );

        return oDate.toLocaleDateString("en-GB", {
          day: "numeric",
          month: "long",
          year: "numeric",
        });
      },

      onBack: function () {
        const oHistory = History.getInstance();
        const sPreviousHash = oHistory.getPreviousHash();

        if (sPreviousHash !== undefined) {
          window.history.go(-1);
          return;
        }

        this.getOwnerComponent().getRouter().navTo("Overview", {}, true);
      },

      onEdit: async function () {
        // Load the dialog only once and reuse it.
        if (!this._oDialog) {
          this._oDialog = await Fragment.load({
            id: this.getView().getId(),
            name: "SprintBoardLite.fragment.TaskEditor",
            controller: this,
          });

          this.getView().addDependent(this._oDialog);
        }

        const oTask = this.getView().getModel("detail").getData();

        const iPriority =
          oTask.priority === "Low" ? 0 : oTask.priority === "Medium" ? 1 : 2;

        const oEditModel = new JSONModel({
          dialogTitle: "Edit Task",
          id: oTask.id,
          title: oTask.title,
          category: oTask.category,
          priorityIndex: iPriority,
          dueDate: oTask.dueDate,
          description: oTask.description,
          favorite: oTask.favorite,
          editMode: true,
        });

        this._oDialog.setModel(oEditModel, "dialog");
        this._oDialog.open();
      },

      onMarkComplete: function () {
        const sTaskId = this.getView().getModel("detail").getProperty("/id");

        const oTasksModel = this.getOwnerComponent().getModel("tasks");

        const aTasks = oTasksModel.getProperty("/tasks");

        const oTask = aTasks.find(function (oItem) {
          return oItem.id === sTaskId;
        });

        if (!oTask) {
          return;
        }

        oTask.status = "Done";

        oTasksModel.refresh(true);

        this.getView().getModel("detail").setProperty("/status", "Done");

        MessageToast.show("Task marked as completed");
      },

      onDelete: function () {
        MessageBox.confirm("Delete this task?", {
          title: "Confirm Deletion",

          onClose: (sAction) => {
            if (sAction !== MessageBox.Action.OK) {
              return;
            }

            const oTasksModel = this.getOwnerComponent().getModel("tasks");

            const sTaskId = this.getView()
              .getModel("detail")
              .getProperty("/id");

            const aTasks = oTasksModel.getProperty("/tasks") || [];

            const iIndex = aTasks.findIndex(function (oTask) {
              return oTask.id === sTaskId;
            });

            if (iIndex === -1) {
              MessageBox.error("Task not found.");
              return;
            }

            const aUpdatedTasks = [...aTasks];

            aUpdatedTasks.splice(iIndex, 1);

            oTasksModel.setProperty("/tasks", aUpdatedTasks);
            oTasksModel.checkUpdate(true);

            MessageToast.show("Task deleted successfully");

            // Navigate back to the Overview page.
            this.getOwnerComponent().getRouter().navTo("Overview", {}, true);
          },
        });
      },

      onSaveTask: function () {
        if (!this._oDialog) {
          return;
        }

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

        const oTasksModel = this.getOwnerComponent().getModel("tasks");
        const aTasks = oTasksModel.getProperty("/tasks") || [];

        // Update existing task through TaskService.
        const bSaved = TaskService.saveTask(aTasks, oTaskData, true);

        if (!bSaved) {
          MessageBox.error("Unable to find the task to update.");
          return;
        }

        // Refresh task model.
        oTasksModel.refresh(true);

        // Synchronize Detail page model.
        const oUpdatedTask = aTasks.find(function (oTask) {
          return oTask.id === oTaskData.id;
        });

        this.getView().getModel("detail").setData(oUpdatedTask);

        MessageToast.show("Task updated successfully");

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
