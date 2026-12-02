import React, {useCallback, useMemo, useState} from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type {BottomTabNavigationProp} from '@react-navigation/bottom-tabs';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';

import AppButton from '../components/AppButton';
import Card from '../components/Card';
import ChipSelector from '../components/ChipSelector';
import DocumentTile from '../components/DocumentTile';
import LabelledInput from '../components/LabelledInput';
import Screen from '../components/Screen';
import SectionHeading from '../components/SectionHeading';
import {useClaims} from '../context/ClaimsContext';
import type {AppTabParamList, PoliciesStackParamList} from '../navigation/types';
import {colors, radius, spacing, typography} from '../theme';
import {CLAIM_TYPES} from '../types';
import type {ClaimDocument, ClaimType} from '../types';
import {formatDateInput, parseDateInput} from '../utils/dateInput';
import {
  DocumentPickerFailure,
  pickClaimDocuments,
} from '../utils/documentPicker';
import type {PickKind} from '../utils/documentPicker';

type Props = NativeStackScreenProps<PoliciesStackParamList, 'RaiseClaim'>;

/** The attachment rules from the brief. */
const MIN_DOCUMENTS = 1;
const MAX_DOCUMENTS = 3;
/** Long enough that the description is actually useful to an assessor. */
const MIN_DESCRIPTION_LENGTH = 20;

interface FormErrors {
  claimType?: string;
  incidentDate?: string;
  description?: string;
  documents?: string;
}

/**
 * The claim form: type, incident date, description and one to three
 * attachments. Validation runs on submit, and each field shows its own error.
 */
export default function RaiseClaimScreen({navigation, route}: Props) {
  const {policyId, policyNumber, policyTitle} = route.params;
  const {submitClaim} = useClaims();

  const [claimType, setClaimType] = useState<ClaimType | null>(null);
  const [incidentDate, setIncidentDate] = useState('');
  const [description, setDescription] = useState('');
  const [documents, setDocuments] = useState<ClaimDocument[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const claimTypeOptions = useMemo(
    () => CLAIM_TYPES.map(type => ({value: type, label: type})),
    [],
  );

  const remainingSlots = MAX_DOCUMENTS - documents.length;

  const clearError = useCallback((field: keyof FormErrors) => {
    setErrors(current => {
      if (!current[field]) {
        return current;
      }
      const next = {...current};
      delete next[field];
      return next;
    });
  }, []);

  const addDocuments = useCallback(
    async (kind: PickKind) => {
      try {
        const picked = await pickClaimDocuments(kind, remainingSlots);
        if (picked.length === 0) {
          return;
        }
        setDocuments(current => [...current, ...picked].slice(0, MAX_DOCUMENTS));
        clearError('documents');
      } catch (caught) {
        const message =
          caught instanceof DocumentPickerFailure
            ? caught.message
            : 'The file could not be attached. Please try again.';
        Alert.alert('Attachment failed', message);
      }
    },
    [remainingSlots, clearError],
  );

  /** Asks whether to pick an image or any other file, then opens the picker. */
  const promptForDocument = useCallback(() => {
    if (remainingSlots <= 0) {
      Alert.alert(
        'Limit reached',
        `You can attach up to ${MAX_DOCUMENTS} documents.`,
      );
      return;
    }
    Alert.alert('Add a document', 'Choose where to pick the file from.', [
      {text: 'Photos and images', onPress: () => addDocuments('image')},
      {text: 'Files and PDFs', onPress: () => addDocuments('any')},
      {text: 'Cancel', style: 'cancel'},
    ]);
  }, [remainingSlots, addDocuments]);

  const removeDocument = useCallback((documentId: string) => {
    setDocuments(current =>
      current.filter(document => document.id !== documentId),
    );
  }, []);

  const handleDateChange = useCallback(
    (next: string) => {
      setIncidentDate(formatDateInput(next));
      clearError('incidentDate');
    },
    [clearError],
  );

  /** Collects every problem at once, so the customer sees them all together. */
  const validate = useCallback((): {errors: FormErrors; iso?: string} => {
    const found: FormErrors = {};

    if (!claimType) {
      found.claimType = 'Choose what you are claiming for';
    }

    const parsedDate = parseDateInput(incidentDate);
    if (incidentDate.trim().length === 0) {
      found.incidentDate = 'Enter the date of the incident';
    } else if (!parsedDate.ok) {
      found.incidentDate = parsedDate.error;
    }

    const trimmedDescription = description.trim();
    if (trimmedDescription.length === 0) {
      found.description = 'Describe what happened';
    } else if (trimmedDescription.length < MIN_DESCRIPTION_LENGTH) {
      found.description = `Add at least ${MIN_DESCRIPTION_LENGTH} characters so we can assess the claim`;
    }

    if (documents.length < MIN_DOCUMENTS) {
      found.documents = 'Attach at least one supporting document';
    }

    return {
      errors: found,
      iso: parsedDate.ok ? parsedDate.iso : undefined,
    };
  }, [claimType, incidentDate, description, documents]);

  const handleSubmit = useCallback(async () => {
    const {errors: found, iso} = validate();
    setErrors(found);
    if (Object.keys(found).length > 0 || !iso || !claimType) {
      return;
    }

    setIsSubmitting(true);
    try {
      const claim = await submitClaim({
        policyId,
        policyNumber,
        claimType,
        incidentDate: iso,
        description,
        documents,
      });

      Alert.alert(
        'Claim submitted',
        `Your claim ${claim.claimNumber} has been raised. You can follow its progress under Claims.`,
        [
          {
            text: 'View claim',
            onPress: () => {
              navigation.goBack();
              navigation
                .getParent<BottomTabNavigationProp<AppTabParamList>>()
                ?.navigate('ClaimsTab', {
                  screen: 'ClaimDetail',
                  params: {claimId: claim.id},
                  // Keeps the claims list underneath, so the back button
                  // returns to it instead of leaving the stack with one screen.
                  initial: false,
                });
            },
          },
        ],
      );
    } catch (caught) {
      Alert.alert(
        'Could not submit',
        caught instanceof Error
          ? caught.message
          : 'Please check your details and try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [
    validate,
    claimType,
    submitClaim,
    policyId,
    policyNumber,
    description,
    documents,
    navigation,
  ]);

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <Card style={styles.policyStrip}>
          <Text style={styles.policyLabel}>Claiming against</Text>
          <Text style={styles.policyTitle}>{policyTitle}</Text>
          <Text style={styles.policyNumber}>{policyNumber}</Text>
        </Card>

        <View style={styles.section}>
          <SectionHeading title="Claim type" />
          <View style={styles.chipWrap}>
            <ChipSelector
              options={claimTypeOptions}
              selected={claimType ?? ('' as ClaimType)}
              onSelect={next => {
                setClaimType(next);
                clearError('claimType');
              }}
              scrollable={false}
            />
          </View>
          {errors.claimType ? (
            <Text style={styles.fieldError}>{errors.claimType}</Text>
          ) : null}
        </View>

        <View style={styles.section}>
          <LabelledInput
            label="Incident date"
            value={incidentDate}
            onChangeText={handleDateChange}
            placeholder="DD/MM/YYYY"
            keyboardType="number-pad"
            maxLength={10}
            error={errors.incidentDate}
            helper="The day the incident happened."
          />
          <View style={styles.quickDates}>
            <QuickDate label="Today" offsetDays={0} onPick={handleDateChange} />
            <QuickDate
              label="Yesterday"
              offsetDays={-1}
              onPick={handleDateChange}
            />
          </View>
        </View>

        <View style={styles.section}>
          <LabelledInput
            label="What happened"
            value={description}
            onChangeText={next => {
              setDescription(next);
              clearError('description');
            }}
            placeholder="Describe the incident, where it happened and what was damaged or treated."
            multiline
            numberOfLines={5}
            maxLength={600}
            error={errors.description}
            helper={`${description.trim().length} of 600 characters`}
          />
        </View>

        <View style={styles.section}>
          <SectionHeading
            title="Supporting documents"
            hint={`${documents.length} of ${MAX_DOCUMENTS}`}
          />

          {documents.length > 0 ? (
            <View style={styles.documentList}>
              {documents.map(document => (
                <DocumentTile
                  key={document.id}
                  document={document}
                  onRemove={() => removeDocument(document.id)}
                />
              ))}
            </View>
          ) : (
            <Card style={styles.documentEmpty}>
              <Text style={styles.documentEmptyText}>
                Attach bills, photos of the damage, or any report that supports
                the claim.
              </Text>
            </Card>
          )}

          <AppButton
            label={
              documents.length === 0 ? 'Add a document' : 'Add another document'
            }
            onPress={promptForDocument}
            variant="secondary"
            size="sm"
            disabled={remainingSlots <= 0}
          />

          {errors.documents ? (
            <Text style={styles.fieldError}>{errors.documents}</Text>
          ) : null}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <AppButton
          label="Submit claim"
          onPress={handleSubmit}
          loading={isSubmitting}
        />
      </View>
    </Screen>
  );
}

/** "Today" / "Yesterday" shortcut for the date field. */
function QuickDate({
  label,
  offsetDays,
  onPick,
}: {
  label: string;
  offsetDays: number;
  onPick: (value: string) => void;
}) {
  const handlePress = () => {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    const pad = (part: number) => String(part).padStart(2, '0');
    onPick(
      `${pad(date.getDate())}${pad(date.getMonth() + 1)}${date.getFullYear()}`,
    );
  };

  return (
    <Pressable onPress={handlePress} hitSlop={6} accessibilityRole="button">
      <Text style={styles.quickDateText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  policyStrip: {
    gap: 2,
    backgroundColor: colors.surfaceMuted,
  },
  policyLabel: {
    ...typography.caption,
    color: colors.textSubtle,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: spacing.xs,
  },
  policyTitle: {
    ...typography.heading,
    color: colors.text,
  },
  policyNumber: {
    ...typography.caption,
    color: colors.textMuted,
    letterSpacing: 0.4,
  },
  section: {
    gap: spacing.md,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  fieldError: {
    ...typography.caption,
    color: colors.danger,
  },
  quickDates: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  quickDateText: {
    ...typography.label,
    color: colors.primary,
  },
  documentList: {
    gap: spacing.sm,
  },
  documentEmpty: {
    backgroundColor: colors.surfaceMuted,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  documentEmptyText: {
    ...typography.body,
    color: colors.textMuted,
    lineHeight: 21,
  },
  footer: {
    padding: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
