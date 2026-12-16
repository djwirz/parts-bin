import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect } from 'storybook/test';
import { parseBrief, type Brief } from '../workshop/briefs.ts';

// Every component's status comes from the front matter of its brief, so the workshop cannot
// disagree with the briefs.
const raw = import.meta.glob<string>('../briefs/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const briefs: Brief[] = Object.values(raw)
  .map(parseBrief)
  .filter((brief): brief is Brief => brief !== undefined)
  .sort((a, b) => a.component.localeCompare(b.component));

const meta = {
  title: 'Workshop/Status',
  render: () =>
    html`<table>
      <caption>
        Component status: proposed (has a brief), prototype (builds, not through every gate), stable
        (released through the gates), adopted (running in an app).
      </caption>
      <thead>
        <tr>
          <th scope="col" style="text-align:left;padding:4px 16px 4px 0">Component</th>
          <th scope="col" style="text-align:left;padding:4px 16px 4px 0">Tag</th>
          <th scope="col" style="text-align:left;padding:4px 0">Status</th>
        </tr>
      </thead>
      <tbody>
        ${briefs.map(
          (brief) =>
            html`<tr>
              <td style="padding:4px 16px 4px 0">${brief.component}</td>
              <td style="padding:4px 16px 4px 0"><code>&lt;${brief.tag}&gt;</code></td>
              <td style="padding:4px 0"><strong>${brief.status}</strong></td>
            </tr>`,
        )}
      </tbody>
    </table>`,
} satisfies Meta;

export default meta;

export const AllComponents: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelectorAll('tbody tr').length).toBe(briefs.length);
  },
};
