import Plugin from "./plugin";
// jsPsychWebgazerInitCamera

export default class jsPsychWebgazerInitCameraPlugin extends Plugin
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
