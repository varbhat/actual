import { Trans } from 'react-i18next';

import type { Template } from '@actual-app/core/types/models/templates';
import type { TransObjectLiteral } from '@actual-app/core/types/util';

import { BySaveAutomationReadOnly } from './BySaveAutomationReadOnly';
import { FixedAutomationReadOnly } from './FixedAutomationReadOnly';
import { HistoricalAutomationReadOnly } from './HistoricalAutomationReadOnly';
import { LimitAutomationReadOnly } from './LimitAutomationReadOnly';
import { LongTermGoalAutomationReadOnly } from './LongTermGoalAutomationReadOnly';
import { PercentageAutomationReadOnly } from './PercentageAutomationReadOnly';
import { RefillAutomationReadOnly } from './RefillAutomationReadOnly';
import { RemainderAutomationReadOnly } from './RemainderAutomationReadOnly';
import { ScheduleAutomationReadOnly } from './ScheduleAutomationReadOnly';

type TemplateSentenceProps = {
  template: Template;
  categoryNameMap: Record<string, string>;
};

export function TemplateSentence({
  template,
  categoryNameMap,
}: TemplateSentenceProps) {
  switch (template.type) {
    case 'limit':
      return <LimitAutomationReadOnly template={template} />;
    case 'refill':
      return <RefillAutomationReadOnly />;
    case 'periodic':
      return <FixedAutomationReadOnly template={template} />;
    case 'schedule':
      return <ScheduleAutomationReadOnly template={template} />;
    case 'percentage':
      return (
        <PercentageAutomationReadOnly
          template={template}
          categoryNameMap={categoryNameMap}
        />
      );
    case 'average':
    case 'weeklyAverage':
    case 'copy':
      return <HistoricalAutomationReadOnly template={template} />;
    case 'by':
    case 'spend':
      return <BySaveAutomationReadOnly template={template} />;
    case 'remainder':
      return <RemainderAutomationReadOnly template={template} />;
    case 'goal':
      return <LongTermGoalAutomationReadOnly template={template} />;
    case 'simple':
    case 'error': {
      const type = template.type;
      return (
        <Trans>
          Unsupported template type: {{ type } satisfies TransObjectLiteral}
        </Trans>
      );
    }
    default:
      template satisfies never;
      return null;
  }
}
