<template>
	<div>Hello World</div>
</template>
<script setup lang="ts">
const { user } = useAuth();

onMounted(() => {
	console.log(user.value);
});
</script>
