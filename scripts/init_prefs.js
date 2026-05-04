window.loadPreferences = async function () {
    try {
        require(['N/query'], function (query) {
            const sql = `SELECT
                    script.id, script.name, script.scripttype, script.appscript,
                    parametersScript.internalid, parametersScript.label, parametersScript.setting, parametersScript.fieldType
                FROM parametersScript
                INNER JOIN script ON parametersScript.owner = script.id
                WHERE parametersScript.setting = 'COMPANY' OR parametersScript.setting = 'USER'`;
            query.runSuiteQL.promise(sql)
                .then(result => {
                    console.log('init_prefs loadPreferences: Preferences query result', result);
                    const preferences = result.asMappedResults();
                    console.log(`init_prefs loadPreferences: Mapped ${preferences.length} preferences`, preferences);

                    window.dispatchEvent(new CustomEvent('FromPage', { detail: { mode: 'list', preferences } }))
                })
                .catch(error => console.error('init_prefs loadPreferences: Error running SuiteQL query', error));
        });
    }
    catch (ex) {
        console.log('init_prefs loadPreferences: Error loading preferences', ex);
        // window.dispatchEvent(new CustomEvent('FormPage', { detail: { mode: 'empty' } }))
    }
}

document.addEventListener('DOMContentLoaded', function () {
    console.log('init_prefs DOMContentLoaded: page ready');

    window.loadPreferences();
}, false);
