import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Activity } from '@/types/Activity';
import { getCategoryColor, getPriorityColor, formatDisplayDate } from '@/utils/helpers';

interface ActivityCardProps {
  activity: Activity;
  onPress?: () => void;
  onToggleComplete?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  showActions?: boolean;
  style?: ViewStyle;
}

export const ActivityCard: React.FC<ActivityCardProps> = ({
  activity,
  onPress,
  onToggleComplete,
  onEdit,
  onDelete,
  showActions = false,
  style,
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.card,
        activity.isCompleted && styles.completedCard,
        style,
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={[
            styles.categoryDot,
            { backgroundColor: getCategoryColor(activity.category) }
          ]} />
          <Text style={[
            styles.title,
            activity.isCompleted && styles.completedText
          ]}>
            {activity.title}
          </Text>
          {onToggleComplete && (
            <TouchableOpacity onPress={onToggleComplete}>
              <Ionicons
                name={activity.isCompleted ? "checkmark-circle" : "ellipse-outline"}
                size={24}
                color={activity.isCompleted ? "#10B981" : "#ccc"}
              />
            </TouchableOpacity>
          )}
        </View>
        
        <View style={styles.metaRow}>
          <Text style={styles.dateTime}>
            {formatDisplayDate(activity.date)} • {activity.time}
          </Text>
          <View style={[
            styles.priorityBadge,
            { backgroundColor: getPriorityColor(activity.priority) }
          ]}>
            <Text style={styles.priorityText}>
              {activity.priority.toUpperCase()}
            </Text>
          </View>
        </View>

        {activity.description && (
          <Text style={styles.description} numberOfLines={2}>
            {activity.description}
          </Text>
        )}
      </View>

      {showActions && (
        <View style={styles.actions}>
          {onEdit && (
            <TouchableOpacity style={styles.actionButton} onPress={onEdit}>
              <Ionicons name="pencil" size={18} color="#4c669f" />
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity style={styles.actionButton} onPress={onDelete}>
              <Ionicons name="trash" size={18} color="#EF4444" />
            </TouchableOpacity>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  completedCard: {
    opacity: 0.7,
    backgroundColor: '#f0f9ff',
  },
  header: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 12,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#666',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dateTime: {
    fontSize: 14,
    color: '#4c669f',
    fontWeight: '500',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: 'bold',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  actionButton: {
    marginLeft: 16,
    padding: 4,
  },
});
