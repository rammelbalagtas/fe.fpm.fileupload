sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"fe/fpm/fileupload/test/integration/pages/ZC_VENDORS_UPLOADMain"
], function (JourneyRunner, ZC_VENDORS_UPLOADMain) {
    'use strict';

    var runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('fe/fpm/fileupload') + '/index.html',
        pages: {
			onTheZC_VENDORS_UPLOADMain: ZC_VENDORS_UPLOADMain
        },
        async: true
    });

    return runner;
});

