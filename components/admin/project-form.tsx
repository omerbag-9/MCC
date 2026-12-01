import { PROJECT_STATUSES, type Project } from "@/lib/db/schema";
import { projectSlides, projectStorySlides } from "@/lib/hero";
import { SlidesField } from "./hero-slides-field";
import { PROJECT_STATUS_LABEL } from "@/lib/news";
import { Card, Checkbox, TextArea, TextField } from "./ui";

/** The project's fields. Wrapped by a plain form (new project) or an EditorForm (edit). */
export function ProjectFields({
  project,
  slideshows,
}: {
  project?: Project;
  /** On the edit form: what the slideshow fields need (the project's photos, in gallery order). */
  slideshows?: { mediaBase: string; uploads: boolean; photoKeys: string[] };
}) {
  const cardFallback = project && slideshows ? projectSlides({ ...project, slideKeys: [] }, slideshows.photoKeys) : [];
  const storyFallback = project && slideshows ? projectStorySlides({ ...project, storySlideKeys: [] }, slideshows.photoKeys) : [];
  return (
    <div className="space-y-6">
      <Card className="space-y-5">
        <TextField name="title" label="Title" defaultValue={project?.title} required />
        <TextField
          name="slug"
          label="URL slug"
          defaultValue={project?.slug}
          hint="The address of the page, e.g. /projects/villa-in-new-cairo. Leave empty to generate from the title."
        />
        <TextArea name="summary" label="Short summary" defaultValue={project?.summary} rows={2} hint="Shown on project cards and in Google results." />
        <TextArea name="body" label="Description" defaultValue={project?.body} rows={10} hint="Separate paragraphs with an empty line." />
      </Card>

      <Card className="grid gap-5 sm:grid-cols-2">
        <TextField name="category" label="Category" defaultValue={project?.category} placeholder="e.g. Residential" hint="Used for the filter on the projects page." />
        <TextField name="location" label="Location" defaultValue={project?.location} />
        <TextField name="client" label="Client" defaultValue={project?.client} />
        <TextField name="year" label="Year completed" type="number" defaultValue={project?.year} />
        <TextField name="areaM2" label="Area (m²)" type="number" defaultValue={project?.areaM2} />
        <div className="sm:col-span-2">
          <TextArea
            name="specs"
            label="Specifications"
            defaultValue={project?.specs}
            rows={5}
            placeholder={"Floors: G + 11\nBasements: 2\nBuilding height: 34 m\nStatus: Completed"}
            hint="One per line, as “Label: value”. Shown in the project overview table, after the details above."
          />
        </div>
        <div className="sm:col-span-2">
          <TextArea
            name="highlights"
            label="Highlights"
            defaultValue={project?.highlights}
            rows={4}
            placeholder={"Landscaped plaza\nTwo basement parking levels\nGlass curtain-wall facade"}
            hint="One per line: features, systems or amenities delivered."
          />
        </div>
      </Card>

      {project && slideshows && (
        <Card className="space-y-8">
          <SlidesField
            name="slideKeys"
            label="Card slideshow (Projects page)"
            folder={`projects/${project.slug}`}
            defaultKeys={project.slideKeys}
            fallbackKeys={cardFallback}
            fallbackText={
              cardFallback.length > 1
                ? `Until you add photos, the card slides through the cover and the next photos of the project (${cardFallback.length} photos).`
                : "Add at least two photos for the card to slide."
            }
            mediaBase={slideshows.mediaBase}
            enabled={slideshows.uploads}
            secondsName="slideSeconds"
            defaultSeconds={project.slideSeconds}
            applyAll={{ name: "slideSecondsAll", what: "the card slideshow" }}
            hint="The photos that slide in this project's card on the Projects page, in this order. Upload new ones or add any project's photos."
          />
          <SlidesField
            name="headerSlideKeys"
            label="Page header slideshow"
            folder={`projects/${project.slug}`}
            defaultKeys={project.headerSlideKeys}
            fallbackKeys={project.slideKeys.length > 0 ? project.slideKeys : cardFallback}
            fallbackText="Until you add photos, the header slides through the same photos as the card."
            mediaBase={slideshows.mediaBase}
            enabled={slideshows.uploads}
            secondsName="headerSlideSeconds"
            defaultSeconds={project.headerSlideSeconds}
            applyAll={{ name: "headerSlideSecondsAll", what: "the page header slideshow" }}
            hint="The photos that slide behind the title of this project's page, in this order."
          />
          <SlidesField
            name="storySlideKeys"
            label="“About the project” slideshow"
            folder={`projects/${project.slug}`}
            defaultKeys={project.storySlideKeys}
            fallbackKeys={storyFallback}
            fallbackText={
              storyFallback.length > 1
                ? `Until you add photos, the section slides through its photo and the next ones of the project (${storyFallback.length} photos).`
                : "Add at least two photos for the section to slide."
            }
            mediaBase={slideshows.mediaBase}
            enabled={slideshows.uploads}
            secondsName="storySlideSeconds"
            defaultSeconds={project.storySlideSeconds}
            applyAll={{ name: "storySlideSecondsAll", what: "the “About the project” slideshow" }}
            hint="The photos that slide beside the text of the “About the project” section, in this order."
          />
        </Card>
      )}

      <Card className="space-y-5">
        <div>
          <label htmlFor="status" className="label">Stage</label>
          <select id="status" name="status" defaultValue={project?.status ?? "completed"} className="field">
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>{PROJECT_STATUS_LABEL[s]}</option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-muted">
            Only completed projects are listed on the projects page. Posting news (won, started, completed) moves the stage for you.
          </p>
        </div>
        <div className="flex flex-wrap gap-6">
          <Checkbox name="published" label="Published (visible on the website)" defaultChecked={project?.published ?? false} />
          <Checkbox name="featured" label="Featured on the home page" defaultChecked={project?.featured ?? false} />
        </div>
        <details className="group">
          <summary className="cursor-pointer text-sm font-medium text-ink-soft">SEO (optional)</summary>
          <div className="mt-4 space-y-5">
            <TextField name="seoTitle" label="SEO title" defaultValue={project?.seoTitle} hint="Defaults to the project title." />
            <TextArea name="seoDescription" label="SEO description" defaultValue={project?.seoDescription} rows={2} hint="Defaults to the summary. ~150 characters." />
          </div>
        </details>
      </Card>

    </div>
  );
}
