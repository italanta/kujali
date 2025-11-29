import { AddNoteToBudgetCommand } from './add-note.command';
import { FunctionHandler } from '@ngfire/functions';

interface AddNoteToBudgetResult{
    success: boolean;
    note: string;
}

export class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand,AddNoteToBudgetResult>{

    async execute(command: AddNoteToBudgetCommand): Promise<AddNoteToBudgetResult>{
        if(!command.note){
            throw new Error("Note is empty");
        }

        if(!command.id){
            throw new Error("id is missing");
        }

        const result = await this.getRepository().addNote({
            id: command.id,
            note: command.note
        })

        return result;
    }
}