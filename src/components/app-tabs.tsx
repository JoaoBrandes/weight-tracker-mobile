import { NativeTabs } from 'expo-router/native-tabs';
import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <NativeTabs
      backgroundColor={colors.background}
      indicatorColor={colors.backgroundElement}
      labelStyle={{ selected: { color: colors.text } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Peso</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="scalemass.fill"
          md="monitor_weight"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="workouts">
        <NativeTabs.Trigger.Label>Treinos</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="figure.strengthtraining.traditional"
          md="fitness_center"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="bmi">
        <NativeTabs.Trigger.Label>IMC</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="function"
          md="calculate"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
