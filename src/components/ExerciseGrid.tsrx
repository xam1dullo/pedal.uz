import { trustHTML } from 'octane';
import { Link } from '@octanejs/tanstack-router/compiled';
import { EXERCISES, exerciseSvg } from '../data/exercises.ts';

export function ExerciseGrid() @{
	<ol class="grid">
		@for (const e of EXERCISES; index i; key e.id) {
			<li>
				<Link to="/mashqlar/$id" params={{ id: e.id }}>
					<span class="pic" dangerouslySetInnerHTML={trustHTML(exerciseSvg(e, false))} />
					<span class="ex-n"><b>{String(i + 1)}</b> {e.short as string}</span>
				</Link>
			</li>
		}
	</ol>
}
