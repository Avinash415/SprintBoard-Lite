sap.ui.define([
    "sap/ui/model/json/JSONModel",
    "sap/ui/Device"
], function (JSONModel, Device) {
    "use strict";

    return {

        createDeviceModel: function () {

            var oModel = new JSONModel(Device);

            oModel.setDefaultBindingMode("OneWay");

            return oModel;
        },

        createTasksModel: function () {

            // Resolve the JSON path using the UI5 namespace
            var sUrl = sap.ui.require.toUrl(
                "SprintBoardLite/model/tasks.json"
            );

            // Create an empty JSON model
            var oModel = new JSONModel();

            // Load task data asynchronously
            oModel.loadData(sUrl);

            return oModel;
        }

    };
});
