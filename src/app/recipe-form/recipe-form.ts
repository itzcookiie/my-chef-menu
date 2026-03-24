import {Component, ElementRef, output, viewChild} from '@angular/core';
import {Kitchen} from '../kitchen';
import {Recipe} from '../schema';

@Component({
  selector: 'app-recipe-form',
  imports: [],
  templateUrl: './recipe-form.html',
  styleUrl: './recipe-form.css',
})
export class RecipeForm {
  onSubmit = output<Recipe[]>()

  nameField = viewChild<ElementRef<HTMLInputElement>>('nameField');
  ingredientsField = viewChild<ElementRef<HTMLInputElement>>('ingredientsField');
  instructionsField = viewChild<ElementRef<HTMLInputElement>>('instructionsField');
  imagesField = viewChild<ElementRef<HTMLInputElement>>('imagesField');
  videosField = viewChild<ElementRef<HTMLInputElement>>('videosField');
  tagsField = viewChild<ElementRef<HTMLInputElement>>('tagsField');

  async uploadFiles(files: FileList): Promise<string[]> {
    const uploadedFiles = [];
    // 1. Get the root directory of your app's private sandboxed file system
    const opfsRoot = await navigator.storage.getDirectory();

    for (const file of files) {
      // 2. Create a file handle inside the OPFS root
      const fileHandle = await opfsRoot.getFileHandle(file.name, {create: true});

      // 3. Open a writable stream
      const writable = await fileHandle.createWritable();

      // 4. Write the file data and close
      await writable.write(file);
      uploadedFiles.push(file.name);
      await writable.close();

      console.log(`Saved ${file.name} to OPFS safely!`);
    }

    return uploadedFiles
  }

  async handleSubmit(event: any) {
    event.preventDefault();
    const newRecipe: Recipe = {
      id: crypto.randomUUID(),
      name: this.nameField()!.nativeElement.value,
      ingredients: this.ingredientsField()!.nativeElement.value,
      instructions: this.instructionsField()!.nativeElement.value,
      images: await this.uploadFiles(this.imagesField()!.nativeElement.files!),
      videos: await this.uploadFiles(this.videosField()!.nativeElement.files!),
      tags: this.tagsField()!.nativeElement.value.split(","),
    }
    console.log('New recipe: ', newRecipe)
    this.onSubmit.emit([newRecipe])
  }

  constructor(private kitchen: Kitchen) {
  }
}

