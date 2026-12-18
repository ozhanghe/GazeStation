import Plugin from "./plugin";
import jsPsychWebgazerInitCameraPlugin from "./camera_init";
import jsPsychWebgazerCalibratePlugin from "./calibrate";
import jsPsychEyetrackingVideoAOIPlugin from "./video_response";
import jsPsychWebgazerRecalibratePlugin from "./recalibration_auto";
import jsPsychWebgazerValidatePlugin from "./validation";

let plugins_types = [jsPsychWebgazerInitCameraPlugin, jsPsychWebgazerCalibratePlugin, jsPsychEyetrackingVideoAOIPlugin, jsPsychWebgazerRecalibratePlugin, jsPsychWebgazerValidatePlugin];
let plugin_tl: Plugin[] = [];
let sel_ind = -1;
let dropdown_type = document.getElementById("properties_type") as HTMLSelectElement;
let plugin_header = 
`
<script src="https://unpkg.com/@jspsych/plugin-webgazer-init-camera@2.1.0"></script>
<script src="https://unpkg.com/@jspsych/plugin-webgazer-calibrate@2.1.0"></script>
<script src="https://unpkg.com/@jspsych/plugin-webgazer-validate@2.1.0"></script>
<script src="https://unpkg.com/@jspsych/plugin-video-keyboard-response@2.2.0"></script>
<script src="https://unpkg.com/@jspsych/plugin-html-button-response@2.1.0"></script>
`;

const api_endpoint = process.env.API_ENDPOINT ?? "http://localhost:3001";

function select(id: string)
{
    let selectedPlugin: Plugin = new Plugin();
    plugin_tl.forEach((v, i) => {
        if(v.id == id)
        {
            selectedPlugin = v;
            sel_ind = i;
        }
    });

    dropdown_type.value = (selectedPlugin.constructor as typeof Plugin).getStringName();
    let props = document.getElementById("custom_properties_container");
    if(!props) return;
    props.innerHTML = "";
    props.appendChild(selectedPlugin.newProperties());

    let vp = document.getElementById("custom_viewport_container");
    if(!vp) return;
    vp.innerHTML = "";
    vp.appendChild((selectedPlugin.constructor as typeof Plugin).newRenderer());
    selectedPlugin.init();
}

plugins_types.forEach((t, ind) => {
    let elem = document.createElement("option");
    elem.value = t.getStringName();
    elem.innerText = t.getStringName();
    dropdown_type?.appendChild(elem);
});

(document.getElementById("add_plg") as HTMLButtonElement).onclick = () => {
    let plugin = plugins_types[0].new();
    plugin_tl.push(plugin);
    select(plugin.id);
    let elem = document.createElement("li");
    elem.innerText = "New Plugin";
    elem.id = "list_"+plugin.id;
    elem.onclick = () => {
        select(plugin.id);
    };
    elem.contentEditable = "true";
    document.getElementById("sidebar-list")?.appendChild(elem);
};

(document.getElementById("sub_plg") as HTMLButtonElement).onclick = () => {
    if (sel_ind < 0 || sel_ind >= plugin_tl.length) return;
    document.getElementById("list_" + plugin_tl[sel_ind].id)?.remove();
    plugin_tl.splice(sel_ind, 1);
    sel_ind = -1;
    if (plugin_tl.length > 0)
    {
        select(plugin_tl[0].id);
    }
    else
    {
        document.getElementById("custom_properties_container")!.innerHTML = "";
        document.getElementById("custom_viewport_container")!.innerHTML = "";
    }
};

(document.getElementById("exp_b") as HTMLButtonElement).onclick = async() => {
    let id = "";
    let codes = "";
    plugin_tl.forEach((v) => {
        id += v.id+",";
        codes += v.codegen();
    });
    let html = `
    <!DOCTYPE html>
    <html>
    <head>
        <title>My experiment</title>
        <script src="https://unpkg.com/jspsych@8.3.0"></script>
        <script src="https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js" crossorigin="anonymous"></script>
        <script src="https://webgazer.cs.brown.edu/webgazer.js"></script>
        <script src="https://unpkg.com/@jspsych/extension-webgazer@1.2.0"></script>
        ${plugin_header}
        <link href="https://unpkg.com/jspsych@8.3.0/css/jspsych.css" rel="stylesheet" type="text/css"/>
    </head>
    <body></body>
    <script>
        webgazer.setTracker("TFFacemesh");
        const jsPsych = initJsPsych({
            extensions: [{type: jsPsychExtensionWebgazer}],
            on_finish: () => {
                jsPsych.data.get().localSave("json", "experiment_data.json");
            }
        });
        ${codes}

        jsPsych.run([${id}]);
    </script>
    </html>
    `;
    const findSyntaxError = (code: string): string | null => {
        try
        {
            new Function(code);
            return null;
        }
        catch(e)
        { 
            return (e as Error).message;
        } 
    };

    if(findSyntaxError(codes))
    {
        alert("Generated code has errors! Export Canceled!");
        return;
    }
    let finalHtml = html;

    try
    {
        let rewritten = await fetch(`${api_endpoint}/rewrite`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({code: html, groundTruth: JSON.stringify(plugin_tl)}),
        });
        let codeData = await rewritten.json();
        const scripts = [...String(codeData.code).matchAll(/<script>([\s\S]*?)<\/script>/g)];
        const lastScript = scripts[scripts.length-1][1] ?? "";
        if (lastScript && !findSyntaxError(lastScript))
        {
            finalHtml = codeData.code;
        }
        else
        {
            console.error("Syntax error during AI format... reverting to autogen code");
        }
    }
    catch(e)
    {
        console.error("Error during AI codegen: "+e);
    }

    let blob = new Blob([finalHtml], {type: "text/html;charset=utf-8"});
    let ln = document.createElement("a");
    let url = URL.createObjectURL(blob);
    
    ln.href = url;
    ln.download = "index.html";
    ln.style.display = "none";
    document.body.appendChild(ln);
    
    ln.click();
    
    document.body.removeChild(ln);
    URL.revokeObjectURL(url);
}

dropdown_type.onchange = () => {
    if (sel_ind < 0 || sel_ind >= plugin_tl.length) return;
    let t = plugins_types[0];
    let item = document.getElementById("list_"+plugin_tl[sel_ind].id);
    if(!item) return;
    plugins_types.forEach((v) => {
        if(v.getStringName() == dropdown_type.value)
        {
            console.log("found")
            t = v;
        }
    });
    plugin_tl[sel_ind] = t.new();
    item.id = "list_"+plugin_tl[sel_ind].id;
    console.log(t+", "+plugin_tl[sel_ind]);
    let id = plugin_tl[sel_ind].id;
    item.onclick = () => {
        select(id);
    };
    select(plugin_tl[sel_ind].id);
}