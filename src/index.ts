import {html, css, LitElement} from "lit";
import {customElement, property} from "lit/decorators.js";

class Plugin
{
    id = "";
    newProperties(): HTMLElement
    {
        throw new Error("Undefined newProperties");
    }

    codegen(): string
    {
        return "";
    }

    setPlaybackTime(time: number)
    {

    }

    static new()
    {
        return new Plugin();
    }

    static newRenderer(): HTMLElement
    {
        let elem = document.createElement("div");
        return elem;
    }

    static getStringName(): string
    {
        return "none";
    }
}

// jsPsychWebgazerInitCamera

class jsPsychWebgazerInitCameraPlugin extends Plugin
{
    instructions = "";
    buttonText = "";
    constructor(instr: string)
    {
        super();
        this.instructions = instr;
        this.id = crypto.randomUUID().toString().replaceAll("-", "_");
    }

    static new()
    {
        return new jsPsychWebgazerInitCameraPlugin("");
    }

    static newRenderer(): HTMLElement
    {
        let elem = document.createElement("div");
        elem.id = jsPsychWebgazerInitCameraPlugin.getStringName()+"_renderer";
        return elem;
    }

    static getStringName(): string
    {
        return "jsPsychWebgazerInitCamera";
    }

    newProperties(): HTMLElement
    {
        let inner =
        `<div class="mb-3">
            <label for="${jsPsychWebgazerInitCameraPlugin.getStringName()}_instructions" class="form-label">Instructions</label>
            <textarea class="form-control" id="${jsPsychWebgazerInitCameraPlugin.getStringName()}_instructions" rows="3">${this.instructions}</textarea>
        </div>
        <div class="mb-3">
            <label for="${jsPsychWebgazerInitCameraPlugin.getStringName()}_button" class="form-label">Button text</label>
            <input class="form-control" id="${jsPsychWebgazerInitCameraPlugin.getStringName()}_button" placeholder="key" value="${this.buttonText}">
        </div>`;
        let elem = document.createElement("div");
        elem.innerHTML = inner;
        return elem;
    }

    codegen(): string
    {
        return `const ${this.id} = {type: jsPsychWebgazerInitCamera, instructions: \`${this.instructions.replaceAll("`", "\\`")}\`, button_text: \`${this.buttonText.replaceAll("`", "\\")}\`};`;
    }

    setPlaybackTime(time: number)
    {
        let instr_area = document.getElementById(`${jsPsychWebgazerInitCameraPlugin.getStringName()}_instructions`) as HTMLTextAreaElement;
        if(!instr_area)
        {
            return;
        }
        instr_area.onchange = () => {
            this.instructions = instr_area.value;
        };

        let button_input = document.getElementById(`${jsPsychWebgazerInitCameraPlugin.getStringName()}_button`) as HTMLInputElement;
        if(!button_input)
        {
            return;
        }
        button_input.oninput = () => {
            this.buttonText = button_input.value;
        };

        let rend = document.getElementById(jsPsychWebgazerInitCameraPlugin.getStringName()+"_renderer");
        if(!rend)
        {
            return;
        }
        rend.innerHTML = this.instructions;
    }
}


let plugins_types = [jsPsychWebgazerInitCameraPlugin];
let plugin_tl: Plugin[] = [];
let sel_ind = -1;
let dropdown_type = document.getElementById("properties_type") as HTMLSelectElement;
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
    selectedPlugin.setPlaybackTime(0);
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
    let elem = document.createElement("li");
    elem.innerText = "New Plugin";
    elem.onclick = () => {
        select(plugin.id);
    };
    elem.contentEditable = "true";
    document.getElementById("sidebar-list")?.appendChild(elem);
};

(document.getElementById("sub_plg") as HTMLButtonElement).onclick = () => {
    let items = document.getElementById("sidebar-list")?.children;
    if(!items) return;
    for(let i = 0;i < items?.length;i++)
    {
        if(i == sel_ind)
        {
            items.item(i)?.remove();
        }
    }
    plugin_tl = plugin_tl.splice(sel_ind, 1);
    select(plugin_tl[0].id);
}