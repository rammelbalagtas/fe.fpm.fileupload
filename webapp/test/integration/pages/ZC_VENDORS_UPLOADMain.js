sap.ui.define(['sap/fe/test/TemplatePage'], function(TemplatePage) {
    'use strict';

    var CustomPageDefinitions = {
        actions: {},
        assertions: {}
    };

    return new TemplatePage(
        'fe.fpm.fileupload::ZC_VENDORS_UPLOADMain',
        CustomPageDefinitions
    );
});