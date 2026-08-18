import {} from "axios";
class Plugin
{
    id = "";
    newProperties(): HTMLElement
    {
        throw new Error("Undefined newProperties, "+this.id);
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
        return `const ${this.id} = {type: jsPsychWebgazerInitCamera, instructions: \`${this.instructions.replaceAll("`", "\\`")}\`, button_text: \`${this.buttonText.replaceAll("`", "\\`")}\`};`;
    }

    render()
    {
        let rend = document.getElementById(jsPsychWebgazerInitCameraPlugin.getStringName()+"_renderer");
        if(!rend)
        {
            return;
        }
        rend.innerHTML = this.instructions;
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
            this.render();
        };

        let button_input = document.getElementById(`${jsPsychWebgazerInitCameraPlugin.getStringName()}_button`) as HTMLInputElement;
        if(!button_input)
        {
            return;
        }
        button_input.oninput = () => {
            this.buttonText = button_input.value;
            this.render();
        };

        this.render();
    }
}

// jsPsychWebgazerCalibrate

class jsPsychWebgazerCalibratePlugin extends Plugin
{
    instructions = "";
    buttonText = "";
    rcp = false;
    ctc = true;
    constructor(rcp: boolean, ctc: boolean)
    {
        super();
        this.rcp = rcp;
        this.ctc = ctc;
        this.id = crypto.randomUUID().toString().replaceAll("-", "_");
    }

    static new()
    {
        return new jsPsychWebgazerCalibratePlugin(false, true);
    }

    static newRenderer(): HTMLElement
    {
        let elem = document.createElement("canvas");
        elem.className = "w-100 h-100";
        elem.width = 800;
        elem.height = 450;
        elem.id = jsPsychWebgazerCalibratePlugin.getStringName()+"_renderer";
        return elem;
    }

    static getStringName(): string
    {
        return "jsPsychWebgazerCalibrate";
    }

    newProperties(): HTMLElement
    {
        let inner =
        `
        <div class="form-check">
            <input class="form-check-input" type="checkbox" value="" id="${jsPsychWebgazerCalibratePlugin.getStringName()}_rcp_chk" ${this.rcp ? "checked" : ""}>
            <label class="form-check-label" for="${jsPsychWebgazerCalibratePlugin.getStringName()}_rcp_chk">
                Randomize Calibration Points
            </label>
        </div>
        <div class="form-check">
            <input class="form-check-input" type="checkbox" value="" id="${jsPsychWebgazerCalibratePlugin.getStringName()}_ctc_chk" ${this.ctc ? "checked" : ""}>
            <label class="form-check-label" for="${jsPsychWebgazerCalibratePlugin.getStringName()}_ctc_chk">
                Click to Calibrate
            </label>
        </div>`;
        let elem = document.createElement("div");
        elem.innerHTML = inner;
        return elem;
    }

    codegen(): string
    {
        return `const ${this.id} = {type: jsPsychWebgazerCalibrate, randomize_calibration_order: ${this.rcp}, calibration_mode: ${this.ctc ? 'click' : 'view'};`;
    }

    render()
    {
        let rend = document.getElementById(jsPsychWebgazerCalibratePlugin.getStringName()+"_renderer") as HTMLCanvasElement;
        if(!rend)
        {
            return;
        }
        let ctx = rend.getContext("2d");
        if(!ctx)
        {
            return;
        }

        let pts = [[10,10], [10,50], [10,90], [50,10], [50,50], [50,90], [90,10], [90,50], [90,90]];
        let dim_x = 800;
        let dim_y = 450;
        ctx.fillStyle = "white";
        ctx.clearRect(0, 0, dim_x, dim_y);
        ctx.fillStyle = "red";
        ctx.strokeStyle = "red"; 
        ctx.lineWidth = 5;
        pts.forEach((v, i) => {
            ctx.beginPath();
            ctx.arc(dim_x*(v[0]/100), dim_y*(v[1]/100), 5, 0, 2 * Math.PI);
            ctx.stroke();
        });
    }

    setPlaybackTime(time: number)
    {
        let rcp_chk = document.getElementById(`${jsPsychWebgazerCalibratePlugin.getStringName()}_rcp_chk`) as HTMLInputElement;
        if(!rcp_chk)
        {
            return;
        }
        rcp_chk.onchange = () => {
            this.rcp = rcp_chk.checked;
            this.render();
        };

        let ctc_chk = document.getElementById(`${jsPsychWebgazerCalibratePlugin.getStringName()}_ctc_chk`) as HTMLInputElement;
        if(!ctc_chk)
        {
            return;
        }
        ctc_chk.onchange = () => {
            this.ctc = ctc_chk.checked;
            this.render();
        };

        this.render();
    }
}


let plugins_types = [jsPsychWebgazerInitCameraPlugin, jsPsychWebgazerCalibratePlugin];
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
    elem.id = "list_"+plugin.id;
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
    plugin_tl.splice(sel_ind, 1);
    select(plugin_tl[0].id);
}

dropdown_type.onchange = () => {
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