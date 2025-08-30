<script lang="ts">
	import parsePhoneNumber from 'libphonenumber-js';

	import * as Card from '$lib/components/ui/card';
	import * as InputOTP from '$lib/components/ui/input-otp/index.js';
	import Input from '$lib/components/ui/input/input.svelte';
	import { Label } from '$lib/components/ui/label';
	import { Button } from '$lib/components/ui/button';
	import { SidechatAPIClient } from 'sidechat.js';
	import { REGEXP_ONLY_DIGITS_AND_CHARS } from 'bits-ui';
	import { goto } from '$app/navigation';
	import { error } from '@sveltejs/kit';

	enum LoginStep {
		EnterPhone,
		VerifySMSCode,
		ConfirmAge,
		RegisterEmail,
		VerifyEmail
	}

	const steps: Record<LoginStep, { title: string; description: string }> = {
		[LoginStep.EnterPhone]: {
			title: 'Login with phone number',
			description:
				'Enter your phone number to log in. You will recieve an SMS message containing a one-time login code'
		},
		[LoginStep.VerifySMSCode]: {
			title: 'Enter SMS one-time code',
			description: 'Enter the one-time code you recieved via SMS'
		},
		[LoginStep.ConfirmAge]: {
			title: 'Confirm age',
			description: 'In order to complete registration, you must confirm your age'
		},
		[LoginStep.RegisterEmail]: {
			title: 'Register email',
			description:
				'To associate you with your university, you must register your school email address'
		},
		[LoginStep.VerifyEmail]: {
			title: 'Verify email',
			description: 'After clicking on the link in your email, press continue to finish logging in'
		}
	};

	const { data } = $props();
	const { client } = data;
	let step = $state(LoginStep.EnterPhone);
	let invalidFields = $state(new Set());
	let registrationId: string | null = $state(null);
</script>

<!-- TODO: split form into components per-step -->
<Card.Root class="w-full max-w-sm">
	<Card.Header>
		<Card.Title>{steps[step].title}</Card.Title>
		<Card.Description>{steps[step].description}</Card.Description>
	</Card.Header>
	<Card.Content>
		{#if step === LoginStep.EnterPhone || step === LoginStep.VerifySMSCode}
			<form
				id="form"
				onsubmit={async (e) => {
					e.preventDefault();
					const data = new FormData(e.currentTarget);
					if (!data.has('phone')) {
						invalidFields.add('phone');
						return;
					}

					const parsedPhone = parsePhoneNumber(data.get('phone')!.toString(), 'US');
					if (parsedPhone === undefined || parsedPhone.country !== 'US') {
						// TODO: actual error messages
						invalidFields.add('phone');
						return;
					}
					const phone = Number(parsedPhone.nationalNumber);

					if (step === LoginStep.EnterPhone) {
						await client.loginViaSMS(phone);
						step = LoginStep.VerifySMSCode;
					} else if (step === LoginStep.VerifySMSCode) {
						if (!data.has('smsCode')) {
							invalidFields.add('smsCode');
							return;
						}
						const res = await client.verifySMSCode(phone, data.get('smsCode')!.toString());
						if (res.registration_id !== undefined) {
							registrationId = res.registration_id;
							step = LoginStep.ConfirmAge;
						} else if (res.logged_in_user?.token !== undefined) {
							// Store token
							localStorage.setItem('token', res.logged_in_user.token);

							if (res.logged_in_user.group) {
								// Continue to app
								await goto('/app');
							} else {
								step = LoginStep.RegisterEmail;
							}
						} else {
							throw new Error(`API returned unknown error after authentication`);
						}
					}
				}}
			>
				<div class="grid gap-6">
					<div class="grid gap-2">
						<Label for="phone">Phone number</Label>
						<Input
							id="phone"
							name="phone"
							type="text"
							placeholder="720-555-0138"
							required
							aria-invalid={invalidFields.has('phone')}
						/>
					</div>
					{#if step === LoginStep.VerifySMSCode}
						<div class="grid gap-2">
							<Label for="phone">SMS Code</Label>
							<InputOTP.Root
								name="smsCode"
								maxlength={6}
								pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
								class="uppercase"
							>
								{#snippet children({ cells })}
									<InputOTP.Group>
										{#each cells.slice(0, 3) as cell}
											<InputOTP.Slot {cell} aria-invalid={invalidFields.has('smsCode')} />
										{/each}
									</InputOTP.Group>
									<InputOTP.Separator />
									<InputOTP.Group>
										{#each cells.slice(3, 6) as cell}
											<InputOTP.Slot {cell} aria-invalid={invalidFields.has('smsCode')} />
										{/each}
									</InputOTP.Group>
								{/snippet}
							</InputOTP.Root>
						</div>
					{/if}
				</div>
			</form>
		{/if}
		{#if step === LoginStep.ConfirmAge}
			<form
				id="form"
				onsubmit={async (e) => {
					e.preventDefault();
					const data = new FormData(e.currentTarget);
					if (!data.has('age')) {
						invalidFields.add('age');
						return;
					}

					if (registrationId === null) {
						error(400, 'No registration ID was stored');
					}

					await client.setAge(Number(data.get('age')!.toString()), registrationId);

					step = LoginStep.RegisterEmail;
				}}
			>
				<div class="grid gap-2">
					<Label for="age">Age</Label>
					<Input
						id="age"
						name="age"
						type="number"
						placeholder="20"
						min={// Why are 13 year-olds allowed to use this app???
						13}
						required
						aria-invalid={invalidFields.has('age')}
					/>
				</div>
			</form>
		{/if}
		{#if step === LoginStep.RegisterEmail}
			<form
				id="form"
				onsubmit={async (e) => {
					e.preventDefault();
					const data = new FormData(e.currentTarget);
					if (!data.has('email')) {
						invalidFields.add('email');
						return;
					}

					await client.registerEmail(data.get('email')!.toString());
					step = LoginStep.VerifyEmail;
				}}
			>
				<div class="grid gap-2">
					<Label for="email">Email</Label>
					<Input
						id="email"
						name="email"
						type="email"
						placeholder="example@example.com"
						required
						aria-invalid={invalidFields.has('email')}
					/>
				</div>
			</form>
		{/if}
	</Card.Content>
	<Card.Footer class="flex-col gap-2">
		<Button
			type="submit"
			class="w-full"
			form={step !== LoginStep.VerifyEmail ? 'form' : null}
			onclick={async () => {
				const res = await client.checkEmailVerification();
				if (res?.user.has_verified_email) {
					goto('/');
				} else {
					// TODO: alerts are probably not the best way to do this lol
					alert('Email has not been verified');
				}
			}}>Continue</Button
		>
	</Card.Footer>
</Card.Root>
