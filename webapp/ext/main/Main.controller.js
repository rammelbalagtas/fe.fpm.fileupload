sap.ui.define(
    [
        'sap/fe/core/PageController',
        'sap/m/MessageToast',
        'sap/ui/core/Fragment',
        "sap/ui/core/mvc/Controller",
        "sap/ui/model/json/JSONModel",
        "sap/ui/core/message/MessageType"
    ],
    function (PageController, MessageToast, Fragment, Controller, JSONModel, MessageType) {
        'use strict';

        return PageController.extend('fe.fpm.fileupload.ext.main.Main', {
            oGlobalBusyDialog: new sap.m.BusyDialog(),
            fileType: String,
            fileName: String,
            fileContent: String,
            fileContent2: Uint8Array,
            oModel: JSONModel,
            /**
             * Called when a controller is instantiated and its View controls (if available) are already created.
             * Can be used to modify the View before it is displayed, to bind event handlers and do other one-time initialization.
             * @memberOf fe.fpm.fileupload.ext.main.Main
             */
            onInit: function () {
                debugger;
                PageController.prototype.onInit.apply(this, arguments); // needs to be called to properly initialize the page controller
            },

            onFiltersChanged: function () {
            },

            /**
             * Similar to onAfterRendering, but this hook is invoked before the controller's View is re-rendered
             * (NOT before the first rendering! onInit() is used for that one!).
             * @memberOf fe.fpm.fileupload.ext.main.Main
             */
            onBeforeRendering: function () {
                debugger;
                this.deletePreviousUpload();
             },

            /**
             * Called when the View has been rendered (so its HTML is part of the document). Post-rendering manipulations of the HTML could be done here.
             * This hook is the same one that SAPUI5 controls get after being rendered.
             * @memberOf fe.fpm.fileupload.ext.main.Main
             */
            //  onAfterRendering: function() {
            //
            //  },

            /**
             * Called when the Controller is destroyed. Use this one to free resources and finalize activities.
             * @memberOf fe.fpm.fileupload.ext.main.Main
             */
            //  onExit: function() {
            //
            //  }
            deletePreviousUpload: function () {
                this.oGlobalBusyDialog.open();
                var oModel = this.getView().getModel();
                var oOperation = oModel.bindContext("/ZC_VENDORS_UPLOAD/com.sap.gateway.srvd.zsd_vendor_upload.v0001.deletePreviousRecords(...)");
                //Success function to display success messages from OData Operation
                var fnSuccess = function (oResponse) {
                    this.oGlobalBusyDialog.close();
                }.bind(this);
                //Error function to display error messages from OData Operation
                var fnError = function (oError) {
                    this.oGlobalBusyDialog.close();
                }.bind(this);
                // Execute OData V4 operation i.e a static action to upload the file
                oOperation.invoke().then(fnSuccess, fnError)
            },

            onUploadComplete: function (oEvent) {
                // Please note that the event response should be taken from the event parameters but for our test example, it is hardcoded.
                var sResponse = "File upload complete. Status: 200",
                    iHttpStatusCode = parseInt(/\d{3}/.exec(sResponse)[0]),
                    sMessage;
                if (sResponse) {
                    this.callODataFunction();
                    sMessage = iHttpStatusCode === 200 ? sResponse + " (Upload Success)" : sResponse + " (Upload Error)";
                }
            },

            // On File Change
            onFileChange: function (oEvent) {
                // Read file
                var file = oEvent.getParameter("files")[0];
                if (file === undefined) {
                    return;
                }
                this.fileType = file.type;
                this.fileName = file.name;
                var that = this;

                //Instantiate JavaScript FileReader API
                var fileReader = new FileReader();
                //Read file content using JavaScript FileReader API
                var readFile = function onReadFile(file) {
                    return new Promise(function (resolve) {
                        fileReader.onload = function (loadEvent) {
                            resolve(loadEvent.target.result.match(/,(.*)$/)[1]);
                        };
                        fileReader.readAsDataURL(file);
                    });
                };

                readFile(file).then(function (result) {
                    that.fileContent = result;
                }, function (error) {
                    MessageToast.show("There is something wrong with the file.")
                }).then(function () {

                });
            },

            onUploadPress: function (oEvent) {
                this.oGlobalBusyDialog.open();
                var oFileUploader = this.byId("idFileUpload");
                oFileUploader.checkFileReadable().then(function () {
                    oFileUploader.upload();
                }, function (error) {
                    MessageToast.show("The file cannot be read. It may have changed.");
                }).then(function () {
                    oFileUploader.clear();
                });
            },

            callODataFunction: function () {
                var oModel = this.getView().getModel();
                var oOperation = oModel.bindContext("/ZC_VENDORS_UPLOAD/com.sap.gateway.srvd.zsd_vendor_upload.v0001.uploadFile1(...)");
                var that = this;
                //Success function to display success messages from OData Operation
                var fnSuccess = function (oResponse) {
                    this.oGlobalBusyDialog.close();
                    var oResults = oOperation.getBoundContext().getObject();

                    oModel.refresh();
                    var oFilterBar = this.byId("FilterBar");
                    oFilterBar.triggerSearch();

                    //var oMacroTable = this.byId("LineItemTable");
                    // oMacroTable.addMessage({
                    //     description: "Some description",
                    //     message: "Some Error",
                    //     persistent: true,
                    //     type: sap.ui.core.MessageType.Error
                    // });

                    // MessageToast.show("Upload successsful");
                    that._oDialog.close();
                    //Clear the file name from file uploader
                    var oFileUploader = this.byId("idFileUpload");
                    oFileUploader.clear();
                    //that._oDialog.destroy();
                    that.fileContent = undefined;
                }.bind(this);
                //Error function to display error messages from OData Operation
                var fnError = function (oError) {
                    this.oGlobalBusyDialog.close();
                    //MessageToast.show(oError.message);

                    //oModel.refresh();
                    //var oFilterBar = this.byId("FilterBar");
                    //oFilterBar.triggerSearch();

                    // MessageToast.show("Upload successsful");
                    that._oDialog.close();
                    //Clear the file name from file uploader
                    var oFileUploader = this.byId("idFileUpload");
                    oFileUploader.clear();
                    //that._oDialog.destroy();
                    that.fileContent = undefined;
                }.bind(this);

                oOperation.setParameter("MimeType", that.fileType);
                oOperation.setParameter("FileName", that.fileName);
                oOperation.setParameter("Attachment", that.fileContent);
                oOperation.setParameter("TestRun", "X");

                // Execute OData V4 operation i.e a static action to upload the file
                oOperation.invoke().then(fnSuccess, fnError)
            },

            onPressUpload: function (oEvent) {
                if (!this._oDialog) {
                    Fragment.load({
                        id: this.getView().getId(),
                        name: "fe.fpm.fileupload.ext.dialog.FileDialog", // Path to your fragment
                        controller: this // Pass the current controller for event handling
                    }).then(function (oDialog) {
                        this._oDialog = oDialog;
                        this.getView().addDependent(oDialog); // Add dialog as dependent to the view
                        oDialog.open();
                    }.bind(this));
                } else {
                    this._oDialog.open(); // Open existing dialog
                }
            },

            onCancelPress: function (oEvent) {
                this._oDialog.close();
                //Clear the file name from file uploader
                var oFileUploader = this.byId("idFileUpload");
                oFileUploader.clear();
                //that._oDialog.destroy();
                this.fileContent = undefined;
            },

            onProcessAll: function (oEvent) {
                this.oGlobalBusyDialog.open();
                var oModel = this.getView().getModel();
                var oOperation = oModel.bindContext("/ZC_VENDORS_UPLOAD/com.sap.gateway.srvd.zsd_vendor_upload.v0001.processAll(...)");
                var that = this;
                //Success function to display success messages from OData Operation
                var fnSuccess = function (oResponse) {
                    this.oGlobalBusyDialog.close();
                    oModel.refresh();
                    var oFilterBar = this.byId("FilterBar");
                    oFilterBar.triggerSearch();
                }.bind(this);
                //Error function to display error messages from OData Operation
                var fnError = function (oError) {
                    MessageToast.show(oError.message);
                    this.oGlobalBusyDialog.close();
                    oModel.refresh();
                    var oFilterBar = this.byId("FilterBar");
                    oFilterBar.triggerSearch();
                }.bind(this);

                // Execute OData V4 operation i.e a static action to upload the file
                oOperation.invoke().then(fnSuccess, fnError)
            },
        });
    }
);
